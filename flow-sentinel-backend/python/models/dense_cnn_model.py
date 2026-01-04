import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from flask import Flask, request, jsonify
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config.settings import DENSE_CNN_CONFIG, MODEL_DIR, SERVER_CONFIG

app = Flask(__name__)
model = None
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')


class DenseLayer(nn.Module):
    def __init__(self, in_channels, growth_rate, kernel_size=3):
        super(DenseLayer, self).__init__()
        self.bn1 = nn.BatchNorm1d(in_channels)
        self.conv1 = nn.Conv1d(in_channels, 4 * growth_rate, kernel_size=1, bias=False)
        self.bn2 = nn.BatchNorm1d(4 * growth_rate)
        self.conv2 = nn.Conv1d(4 * growth_rate, growth_rate, kernel_size=kernel_size, padding=kernel_size//2, bias=False)
        self.dropout = nn.Dropout(0.2)
    
    def forward(self, x):
        out = self.conv1(F.relu(self.bn1(x)))
        out = self.conv2(F.relu(self.bn2(out)))
        out = self.dropout(out)
        return torch.cat([x, out], 1)


class DenseBlock(nn.Module):
    def __init__(self, in_channels, num_layers, growth_rate, kernel_size=3):
        super(DenseBlock, self).__init__()
        self.layers = nn.ModuleList()
        for i in range(num_layers):
            self.layers.append(DenseLayer(in_channels + i * growth_rate, growth_rate, kernel_size))
    
    def forward(self, x):
        for layer in self.layers:
            x = layer(x)
        return x


class TransitionLayer(nn.Module):
    def __init__(self, in_channels, out_channels):
        super(TransitionLayer, self).__init__()
        self.bn = nn.BatchNorm1d(in_channels)
        self.conv = nn.Conv1d(in_channels, out_channels, kernel_size=1, bias=False)
        self.pool = nn.AvgPool1d(kernel_size=2, stride=2)
    
    def forward(self, x):
        out = self.conv(F.relu(self.bn(x)))
        return self.pool(out)


class DenseCNN(nn.Module):
    def __init__(self, config=None):
        super(DenseCNN, self).__init__()
        config = config or DENSE_CNN_CONFIG
        growth_rate = config.get('growth_rate', 32)
        num_layers = config.get('num_layers', 4)
        kernel_size = config.get('kernel_size', 3)
        input_channels = config.get('input_channels', 8)
        num_classes = config.get('num_classes', 2)
        compression = config.get('compression_factor', 0.5)
        
        self.conv1 = nn.Conv1d(input_channels, 64, kernel_size=7, stride=2, padding=3, bias=False)
        self.bn1 = nn.BatchNorm1d(64)
        self.pool1 = nn.MaxPool1d(kernel_size=3, stride=2, padding=1)
        
        num_features = 64
        self.dense1 = DenseBlock(num_features, num_layers, growth_rate, kernel_size)
        num_features = num_features + num_layers * growth_rate
        self.trans1 = TransitionLayer(num_features, int(num_features * compression))
        num_features = int(num_features * compression)
        
        self.dense2 = DenseBlock(num_features, num_layers, growth_rate, kernel_size)
        num_features = num_features + num_layers * growth_rate
        
        self.bn_final = nn.BatchNorm1d(num_features)
        self.global_pool = nn.AdaptiveAvgPool1d(1)
        self.fc = nn.Linear(num_features, num_classes)
    
    def forward(self, x):
        out = F.relu(self.bn1(self.conv1(x)))
        out = self.pool1(out)
        out = self.dense1(out)
        out = self.trans1(out)
        out = self.dense2(out)
        out = self.global_pool(F.relu(self.bn_final(out)))
        out = out.view(out.size(0), -1)
        out = self.fc(out)
        return out


def load_model():
    global model
    model_path = os.path.join(MODEL_DIR, 'dense_cnn_model.pth')
    if os.path.exists(model_path):
        model = DenseCNN()
        model.load_state_dict(torch.load(model_path, map_location=device))
        model.to(device)
        model.eval()
        print(f"模型已加载: {model_path}")
    else:
        print("未找到预训练模型，将使用模拟推理")


def prepare_input(data):
    if isinstance(data, dict):
        features = []
        for key in ['tcp_flags_pattern', 'packet_size_sequence', 'payload_pattern', 
                    'connection_state', 'header_features', 'protocol_features']:
            if key in data:
                features.extend(data[key])
            else:
                features.extend([0.0] * 8)
        x = np.array(features).reshape(1, 8, -1)
    elif isinstance(data, list):
        x = np.array(data).reshape(1, 8, -1)
    else:
        x = np.array(data).reshape(1, 8, -1)
    return torch.FloatTensor(x).to(device)


def predict(data):
    global model
    x = prepare_input(data)
    if model is None:
        score = float(np.random.random() * 0.3 + 0.3)
        return score
    with torch.no_grad():
        output = model(x)
        proba = F.softmax(output, dim=1)
        score = float(proba[0, 1].cpu().numpy())
    return score


def train_model(train_loader, val_loader=None, config=None, epochs=50):
    config = config or DENSE_CNN_CONFIG
    local_model = DenseCNN(config).to(device)
    optimizer = torch.optim.Adam(local_model.parameters(), lr=0.001)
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
            optimizer.step()
            total_loss += loss.item()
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
                torch.save(local_model.state_dict(), os.path.join(MODEL_DIR, 'dense_cnn_model.pth'))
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
            'model_type': 'dense_cnn'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    load_model()
    port = SERVER_CONFIG.get('dense_cnn_port', 5002)
    print(f"Dense-CNN 推理服务启动: http://localhost:{port}")
    app.run(host=SERVER_CONFIG.get('host', '0.0.0.0'), port=port, debug=False)
