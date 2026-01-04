import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from flask import Flask, request, jsonify
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config.settings import MSAFEN_CONFIG, MODEL_DIR, SERVER_CONFIG

app = Flask(__name__)
model = None
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')


class DilatedConv1d(nn.Module):
    def __init__(self, in_channels, out_channels, kernel_size=3, dilation=1):
        super(DilatedConv1d, self).__init__()
        padding = (kernel_size - 1) * dilation // 2
        self.conv = nn.Conv1d(in_channels, out_channels, kernel_size, padding=padding, dilation=dilation)
        self.bn = nn.BatchNorm1d(out_channels)
    
    def forward(self, x):
        return F.relu(self.bn(self.conv(x)))


class MultiScaleDilatedAttention(nn.Module):
    def __init__(self, hidden_dim, num_heads=8, dilation_rates=[1, 3, 5], dropout=0.1):
        super(MultiScaleDilatedAttention, self).__init__()
        self.num_heads = num_heads
        self.hidden_dim = hidden_dim
        self.head_dim = hidden_dim // num_heads
        
        self.dilated_convs = nn.ModuleList([
            DilatedConv1d(hidden_dim, hidden_dim, kernel_size=3, dilation=r)
            for r in dilation_rates
        ])
        
        self.q_linear = nn.Linear(hidden_dim, hidden_dim)
        self.k_linear = nn.Linear(hidden_dim, hidden_dim)
        self.v_linear = nn.Linear(hidden_dim, hidden_dim)
        
        self.gate = nn.Sequential(
            nn.Linear(hidden_dim * len(dilation_rates), len(dilation_rates)),
            nn.Softmax(dim=-1)
        )
        
        self.out_linear = nn.Linear(hidden_dim, hidden_dim)
        self.dropout = nn.Dropout(dropout)
        self.layer_norm = nn.LayerNorm(hidden_dim)
    
    def forward(self, x):
        batch_size, seq_len, _ = x.size()
        residual = x
        
        x_conv = x.transpose(1, 2)
        multi_scale_features = [conv(x_conv).transpose(1, 2) for conv in self.dilated_convs]
        
        concat_features = torch.cat(multi_scale_features, dim=-1)
        gate_weights = self.gate(concat_features).unsqueeze(-1)
        
        stacked = torch.stack(multi_scale_features, dim=-1)
        x_fused = (stacked * gate_weights).sum(dim=-1)
        
        Q = self.q_linear(x_fused).view(batch_size, seq_len, self.num_heads, self.head_dim).transpose(1, 2)
        K = self.k_linear(x_fused).view(batch_size, seq_len, self.num_heads, self.head_dim).transpose(1, 2)
        V = self.v_linear(x_fused).view(batch_size, seq_len, self.num_heads, self.head_dim).transpose(1, 2)
        
        scores = torch.matmul(Q, K.transpose(-2, -1)) / np.sqrt(self.head_dim)
        attn_weights = F.softmax(scores, dim=-1)
        attn_weights = self.dropout(attn_weights)
        
        attn_output = torch.matmul(attn_weights, V)
        attn_output = attn_output.transpose(1, 2).contiguous().view(batch_size, seq_len, self.hidden_dim)
        
        output = self.out_linear(attn_output)
        output = self.dropout(output)
        
        return self.layer_norm(output + residual)


class FeedForward(nn.Module):
    def __init__(self, hidden_dim, ff_dim=None, dropout=0.1):
        super(FeedForward, self).__init__()
        ff_dim = ff_dim or hidden_dim * 4
        self.fc1 = nn.Linear(hidden_dim, ff_dim)
        self.fc2 = nn.Linear(ff_dim, hidden_dim)
        self.dropout = nn.Dropout(dropout)
        self.layer_norm = nn.LayerNorm(hidden_dim)
    
    def forward(self, x):
        residual = x
        x = F.gelu(self.fc1(x))
        x = self.dropout(x)
        x = self.fc2(x)
        x = self.dropout(x)
        return self.layer_norm(x + residual)


class MSAFENBlock(nn.Module):
    def __init__(self, hidden_dim, num_heads=8, dilation_rates=[1, 3, 5], dropout=0.1):
        super(MSAFENBlock, self).__init__()
        self.msda = MultiScaleDilatedAttention(hidden_dim, num_heads, dilation_rates, dropout)
        self.ffn = FeedForward(hidden_dim, dropout=dropout)
    
    def forward(self, x):
        x = self.msda(x)
        x = self.ffn(x)
        return x


class MSAFEN(nn.Module):
    def __init__(self, config=None):
        super(MSAFEN, self).__init__()
        config = config or MSAFEN_CONFIG
        feature_dim = config.get('feature_dim', 32)
        hidden_dim = config.get('hidden_dim', 256)
        num_heads = config.get('attention_heads', 8)
        dilation_rates = config.get('dilation_rates', [1, 3, 5])
        dropout = config.get('dropout_rate', 0.1)
        num_classes = config.get('num_classes', 2)
        
        self.input_proj = nn.Linear(feature_dim, hidden_dim)
        self.pos_encoding = nn.Parameter(torch.randn(1, 512, hidden_dim) * 0.02)
        
        self.blocks = nn.ModuleList([
            MSAFENBlock(hidden_dim, num_heads, dilation_rates, dropout)
            for _ in range(3)
        ])
        
        self.global_pool = nn.AdaptiveAvgPool1d(1)
        self.classifier = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim // 2, num_classes)
        )
    
    def forward(self, x):
        batch_size, seq_len, _ = x.size()
        x = self.input_proj(x)
        x = x + self.pos_encoding[:, :seq_len, :]
        for block in self.blocks:
            x = block(x)
        x = x.transpose(1, 2)
        x = self.global_pool(x).squeeze(-1)
        x = self.classifier(x)
        return x


def load_model():
    global model
    model_path = os.path.join(MODEL_DIR, 'msafen_model.pth')
    if os.path.exists(model_path):
        config = MSAFEN_CONFIG.copy()
        model = MSAFEN(config)
        model.load_state_dict(torch.load(model_path, map_location=device))
        model.to(device)
        model.eval()
        print(f"模型已加载: {model_path}")
    else:
        print("未找到预训练模型，将使用模拟推理")


def prepare_input(data, seq_len=64, feature_dim=32):
    if isinstance(data, dict):
        features = []
        for key in ['temporal_pattern', 'burst_frequency', 'long_term_trend',
                    'periodic_signal', 'anomaly_score', 'sequence_length',
                    'cross_correlation', 'spectral_entropy']:
            features.append(data.get(key, np.random.random()))
        while len(features) < feature_dim:
            features.append(np.random.random() * 0.5)
        x = np.tile(features[:feature_dim], (seq_len, 1)).reshape(1, seq_len, feature_dim)
    elif isinstance(data, list):
        x = np.array(data).reshape(1, seq_len, feature_dim)
    else:
        x = np.array(data).reshape(1, seq_len, feature_dim)
    x = x + np.random.randn(*x.shape) * 0.01
    return torch.FloatTensor(x).to(device)


def predict(data):
    global model
    x = prepare_input(data)
    if model is None:
        score = float(np.random.random() * 0.4 + 0.3)
        return score
    with torch.no_grad():
        output = model(x)
        proba = F.softmax(output, dim=1)
        score = float(proba[0, 1].cpu().numpy())
    return score


def train_model(train_loader, val_loader=None, config=None, epochs=80):
    config = config or MSAFEN_CONFIG
    local_model = MSAFEN(config).to(device)
    optimizer = torch.optim.AdamW(local_model.parameters(), lr=0.0005, weight_decay=0.01)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)
    criterion = nn.CrossEntropyLoss()
    best_acc = 0.0
    for epoch in range(epochs):
        local_model.train()
        total_loss = 0
        for batch_x, batch_y in train_loader:
            batch_x, batch_y = batch_x.to(device), batch_y.to(device)
            optimizer.zero_grad()
            output = local_model(batch_x)
            loss = criterion(output, batch_y)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(local_model.parameters(), max_norm=1.0)
            optimizer.step()
            total_loss += loss.item()
        scheduler.step()
        if val_loader:
            local_model.eval()
            correct = 0
            total = 0
            with torch.no_grad():
                for batch_x, batch_y in val_loader:
                    batch_x, batch_y = batch_x.to(device), batch_y.to(device)
                    output = local_model(batch_x)
                    _, predicted = torch.max(output.data, 1)
                    total += batch_y.size(0)
                    correct += (predicted == batch_y).sum().item()
            acc = correct / total
            if acc > best_acc:
                best_acc = acc
                torch.save(local_model.state_dict(), os.path.join(MODEL_DIR, 'msafen_model.pth'))
        print(f"Epoch {epoch+1}/{epochs}, Loss: {total_loss:.4f}")
    return local_model


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'model_loaded': model is not None})


@app.route('/predict', methods=['POST'])
def predict_endpoint():
    try:
        data = request.json
        score = predict(data.get('features', data))
        return jsonify({
            'score': score,
            'is_anomaly': score > 0.5,
            'model_type': 'msafen'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    load_model()
    port = SERVER_CONFIG.get('msafen_port', 5003)
    print(f"MSAFEN 推理服务启动: http://localhost:{port}")
    app.run(host=SERVER_CONFIG.get('host', '0.0.0.0'), port=port, debug=False)
