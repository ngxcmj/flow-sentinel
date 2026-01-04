import os
import yaml

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, 'saved_models')
DATA_DIR = os.path.join(BASE_DIR, 'data')
LOG_DIR = os.path.join(BASE_DIR, 'logs')

os.makedirs(MODEL_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(LOG_DIR, exist_ok=True)

LIGHTGBM_CONFIG = {
    'num_leaves': 31,
    'max_depth': -1,
    'learning_rate': 0.05,
    'n_estimators': 500,
    'feature_fraction': 0.8,
    'bagging_fraction': 0.8,
    'bagging_freq': 5,
    'verbose': -1,
    'objective': 'binary',
    'metric': 'auc'
}

DENSE_CNN_CONFIG = {
    'growth_rate': 32,
    'num_layers': 4,
    'kernel_size': 3,
    'dropout_rate': 0.2,
    'compression_factor': 0.5,
    'input_channels': 8,
    'num_classes': 2
}

MSAFEN_CONFIG = {
    'dilation_rates': [1, 3, 5],
    'attention_heads': 8,
    'hidden_dim': 256,
    'dropout_rate': 0.1,
    'use_gate': True,
    'sequence_length': 64,
    'feature_dim': 32,
    'num_classes': 2
}

FEATURE_NAMES = [
    'request_frequency',
    'user_agent_entropy',
    'method_ratio',
    'error_5xx_rate',
    'response_time_zscore',
    'request_size_normalized',
    'path_length',
    'param_count',
    'session_duration',
    'ip_request_count',
    'referer_present',
    'unusual_user_agent'
]

ANOMALY_TYPES = [
    'normal',
    'sql_injection',
    'xss_attack',
    'brute_force',
    'ddos',
    'scanning',
    'other'
]

SERVER_CONFIG = {
    'lightgbm_port': 5001,
    'dense_cnn_port': 5002,
    'msafen_port': 5003,
    'host': '0.0.0.0'
}
