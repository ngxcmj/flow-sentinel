import numpy as np
import lightgbm as lgb
from flask import Flask, request, jsonify
import joblib
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config.settings import LIGHTGBM_CONFIG, MODEL_DIR, FEATURE_NAMES, SERVER_CONFIG
from utils.feature_engineering import extract_features

app = Flask(__name__)
model = None

def load_model():
    global model
    model_path = os.path.join(MODEL_DIR, 'lightgbm_model.pkl')
    if os.path.exists(model_path):
        model = joblib.load(model_path)
        print(f"模型已加载: {model_path}")
    else:
        print("未找到预训练模型，将使用模拟推理")

def train_model(X_train, y_train, X_val=None, y_val=None, config=None):
    config = config or LIGHTGBM_CONFIG
    train_data = lgb.Dataset(X_train, label=y_train, feature_name=FEATURE_NAMES[:X_train.shape[1]])
    valid_sets = [train_data]
    if X_val is not None and y_val is not None:
        valid_data = lgb.Dataset(X_val, label=y_val, reference=train_data)
        valid_sets.append(valid_data)
    params = {
        'objective': config.get('objective', 'binary'),
        'metric': config.get('metric', 'auc'),
        'num_leaves': config.get('num_leaves', 31),
        'max_depth': config.get('max_depth', -1),
        'learning_rate': config.get('learning_rate', 0.05),
        'feature_fraction': config.get('feature_fraction', 0.8),
        'bagging_fraction': config.get('bagging_fraction', 0.8),
        'bagging_freq': config.get('bagging_freq', 5),
        'verbose': config.get('verbose', -1)
    }
    trained_model = lgb.train(
        params,
        train_data,
        num_boost_round=config.get('n_estimators', 500),
        valid_sets=valid_sets,
        callbacks=[lgb.early_stopping(stopping_rounds=10)] if len(valid_sets) > 1 else None
    )
    return trained_model

def predict(features):
    global model
    if model is None:
        weights = np.array([0.23, 0.18, 0.09, 0.12, 0.08, 0.08, 0.05, 0.04, 0.03, 0.05, 0.02, 0.03])
        weights = weights[:len(features)]
        score = np.dot(features, weights) / weights.sum()
        noise = (np.random.random() - 0.5) * 0.1
        return float(np.clip(score + noise, 0, 1))
    proba = model.predict(features.reshape(1, -1))
    return float(proba[0])

def get_feature_importance():
    global model
    if model is None:
        return {name: 1.0 / len(FEATURE_NAMES) for name in FEATURE_NAMES}
    importance = model.feature_importance(importance_type='gain')
    importance = importance / importance.sum()
    return {FEATURE_NAMES[i]: float(importance[i]) for i in range(min(len(FEATURE_NAMES), len(importance)))}

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'model_loaded': model is not None})

@app.route('/predict', methods=['POST'])
def predict_endpoint():
    try:
        data = request.json
        if 'features' in data:
            features = np.array(data['features'])
        else:
            features = extract_features(data)
        score = predict(features)
        return jsonify({
            'score': score,
            'is_anomaly': score > 0.5,
            'model_type': 'lightgbm'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/predict_batch', methods=['POST'])
def predict_batch():
    try:
        data = request.json
        samples = data.get('samples', [])
        results = []
        for sample in samples:
            if 'features' in sample:
                features = np.array(sample['features'])
            else:
                features = extract_features(sample)
            score = predict(features)
            results.append({'score': score, 'is_anomaly': score > 0.5})
        return jsonify({'results': results})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/feature_importance', methods=['GET'])
def feature_importance():
    importance = get_feature_importance()
    return jsonify(importance)

@app.route('/train', methods=['POST'])
def train_endpoint():
    try:
        data = request.json
        X_train = np.array(data['X_train'])
        y_train = np.array(data['y_train'])
        X_val = np.array(data['X_val']) if 'X_val' in data else None
        y_val = np.array(data['y_val']) if 'y_val' in data else None
        config = data.get('config', LIGHTGBM_CONFIG)
        global model
        model = train_model(X_train, y_train, X_val, y_val, config)
        model_path = os.path.join(MODEL_DIR, 'lightgbm_model.pkl')
        joblib.dump(model, model_path)
        return jsonify({
            'status': 'success',
            'message': '模型训练完成',
            'model_path': model_path
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    load_model()
    port = SERVER_CONFIG.get('lightgbm_port', 5001)
    print(f"LightGBM 推理服务启动: http://localhost:{port}")
    app.run(host=SERVER_CONFIG.get('host', '0.0.0.0'), port=port, debug=False)
