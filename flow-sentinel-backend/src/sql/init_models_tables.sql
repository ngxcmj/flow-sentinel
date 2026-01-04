-- =====================================================
-- Flow Sentinel AI 模型模块数据库表结构
-- =====================================================

-- 模型表：存储AI模型基本信息
CREATE TABLE IF NOT EXISTS models (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  type ENUM('lightgbm', 'dense_cnn', 'msafen', 'ensemble') NOT NULL,
  description TEXT,
  version VARCHAR(20) NOT NULL,
  status ENUM('active', 'standby', 'archived', 'training') DEFAULT 'standby',
  file_path VARCHAR(255),
  config JSON,
  accuracy DECIMAL(5,2) DEFAULT 0,
  precision_score DECIMAL(5,2) DEFAULT 0,
  recall_score DECIMAL(5,2) DEFAULT 0,
  f1_score DECIMAL(5,2) DEFAULT 0,
  training_samples INT DEFAULT 0,
  features INT DEFAULT 0,
  inference_time_ms DECIMAL(6,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 模型版本表：存储模型版本历史
CREATE TABLE IF NOT EXISTS model_versions (
  id VARCHAR(36) PRIMARY KEY,
  model_id VARCHAR(36) NOT NULL,
  version VARCHAR(20) NOT NULL,
  accuracy DECIMAL(5,2),
  precision_score DECIMAL(5,2),
  recall_score DECIMAL(5,2),
  f1_score DECIMAL(5,2),
  training_samples INT,
  training_duration INT COMMENT '训练时长(秒)',
  file_path VARCHAR(255),
  changelog TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (model_id) REFERENCES models(id) ON DELETE CASCADE
);

-- 训练任务表：存储模型训练任务
CREATE TABLE IF NOT EXISTS training_jobs (
  id VARCHAR(36) PRIMARY KEY,
  model_id VARCHAR(36) NOT NULL,
  status ENUM('pending', 'running', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
  config JSON COMMENT '训练配置参数',
  progress INT DEFAULT 0 COMMENT '训练进度(0-100)',
  current_epoch INT DEFAULT 0,
  total_epochs INT DEFAULT 100,
  current_loss DECIMAL(10,6),
  best_accuracy DECIMAL(5,2),
  started_at TIMESTAMP NULL,
  completed_at TIMESTAMP NULL,
  error_message TEXT,
  created_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (model_id) REFERENCES models(id) ON DELETE CASCADE
);

-- 特征重要性表：存储模型特征权重分析结果
CREATE TABLE IF NOT EXISTS feature_importance (
  id VARCHAR(36) PRIMARY KEY,
  model_version_id VARCHAR(36) NOT NULL,
  feature_name VARCHAR(100) NOT NULL,
  importance DECIMAL(6,5) NOT NULL COMMENT '重要性分数(0-1)',
  importance_rank INT NOT NULL COMMENT '重要性排名',
  change_from_previous DECIMAL(6,5) DEFAULT 0 COMMENT '与上一版本的变化',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (model_version_id) REFERENCES model_versions(id) ON DELETE CASCADE
);

-- 推理日志表：存储模型推理记录
CREATE TABLE IF NOT EXISTS inference_logs (
  id VARCHAR(36) PRIMARY KEY,
  model_id VARCHAR(36) NOT NULL,
  input_data JSON,
  prediction VARCHAR(50),
  confidence DECIMAL(5,4),
  inference_time_ms DECIMAL(6,2),
  is_anomaly BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_model_created (model_id, created_at),
  INDEX idx_anomaly (is_anomaly, created_at)
);

-- 创建索引优化查询
CREATE INDEX IF NOT EXISTS idx_models_status ON models(status);
CREATE INDEX IF NOT EXISTS idx_models_type ON models(type);
CREATE INDEX IF NOT EXISTS idx_training_jobs_status ON training_jobs(status);
CREATE INDEX IF NOT EXISTS idx_training_jobs_model ON training_jobs(model_id);
CREATE INDEX IF NOT EXISTS idx_model_versions_model ON model_versions(model_id);

-- =====================================================
-- 初始化数据：预置三个核心AI模型
-- =====================================================

INSERT INTO models (id, name, type, description, version, status, accuracy, precision_score, recall_score, f1_score, training_samples, features, inference_time_ms, config) VALUES
-- LightGBM 异常流量分类模型
('model-lightgbm-001', 'LightGBM Classifier', 'lightgbm', 
 '基于LightGBM的异常流量分类算法。采用直方图分桶技术处理高维异构数据，支持类别型特征（HTTP方法、状态码）的高效处理。具备特征重要性自动量化能力，可识别SQL注入、暴力破解等攻击的关键判别指标。',
 '2.1.3', 'active', 96.80, 94.20, 98.10, 96.10, 2847592, 47, 2.3,
 '{"num_leaves": 31, "max_depth": -1, "learning_rate": 0.05, "n_estimators": 500, "feature_fraction": 0.8, "bagging_fraction": 0.8, "bagging_freq": 5}'),

-- Dense-CNN 局部特征提取模型
('model-densecnn-001', 'Dense-CNN Feature Extractor', 'dense_cnn',
 '基于Dense-CNN的局部特征提取模块。通过密集跨层连接实现特征复用，支持VALID/Non-causal/Causal三种卷积方式。可精细化捕捉不同协议层的局部模式（如TCP标志位组合），参数效率较传统CNN提升30%。',
 '1.0.2', 'active', 94.50, 92.80, 95.60, 94.18, 2456891, 32, 4.5,
 '{"growth_rate": 32, "num_layers": 4, "kernel_size": 3, "dropout_rate": 0.2, "compression_factor": 0.5}'),

-- MSAFEN 全局特征提取模型
('model-msafen-001', 'MSAFEN Global Extractor', 'msafen',
 '多尺度扩展注意力增强网络(MSAFEN)用于全局特征提取。采用多尺度空洞卷积(膨胀率r={1,3,5})捕获不同时间粒度特征，通过门控机制实现自适应融合。计算复杂度较传统Transformer降低62%，对慢速端口扫描等长周期异常检出率提升21.8%。',
 '1.1.0', 'active', 95.20, 93.50, 96.80, 95.13, 2654738, 64, 8.2,
 '{"dilation_rates": [1, 3, 5], "attention_heads": 8, "hidden_dim": 256, "dropout_rate": 0.1, "use_gate": true}'),

-- 集成模型
('model-ensemble-001', 'Ensemble Model', 'ensemble',
 '集成模型，融合LightGBM、Dense-CNN和MSAFEN的预测结果。采用加权投票策略，根据各模型在不同异常类型上的表现动态调整权重，实现更高的整体检测准确率。',
 '1.0.0', 'standby', 97.50, 95.80, 98.50, 97.14, 2847592, 143, 15.0,
 '{"weights": {"lightgbm": 0.4, "dense_cnn": 0.3, "msafen": 0.3}, "voting_strategy": "weighted_soft"}');

-- 插入模型版本记录
INSERT INTO model_versions (id, model_id, version, accuracy, precision_score, recall_score, f1_score, training_samples, training_duration, changelog) VALUES
('ver-lgbm-213', 'model-lightgbm-001', '2.1.3', 96.80, 94.20, 98.10, 96.10, 2847592, 3600, '优化特征分桶策略，提升类别特征处理效率'),
('ver-lgbm-212', 'model-lightgbm-001', '2.1.2', 95.20, 93.10, 96.80, 94.93, 2654738, 3200, '增加HTTP方法比例特征'),
('ver-lgbm-211', 'model-lightgbm-001', '2.1.1', 94.60, 92.50, 96.20, 94.31, 2456891, 2800, '初始版本'),
('ver-dcnn-102', 'model-densecnn-001', '1.0.2', 94.50, 92.80, 95.60, 94.18, 2456891, 7200, '优化密集连接参数'),
('ver-dcnn-101', 'model-densecnn-001', '1.0.1', 93.80, 91.90, 95.20, 93.52, 2200000, 6800, '增加Causal卷积支持'),
('ver-msafen-110', 'model-msafen-001', '1.1.0', 95.20, 93.50, 96.80, 95.13, 2654738, 10800, '优化门控机制'),
('ver-msafen-100', 'model-msafen-001', '1.0.0', 94.10, 92.30, 95.80, 94.02, 2400000, 9600, '初始版本');

-- 插入特征重要性数据（LightGBM模型）
INSERT INTO feature_importance (id, model_version_id, feature_name, importance, importance_rank, change_from_previous) VALUES
('fi-001', 'ver-lgbm-213', 'request_frequency', 0.23000, 1, 0.05000),
('fi-002', 'ver-lgbm-213', 'user_agent_entropy', 0.18000, 2, -0.02000),
('fi-003', 'ver-lgbm-213', 'ip_geolocation', 0.15000, 3, 0.03000),
('fi-004', 'ver-lgbm-213', 'request_path_length', 0.12000, 4, 0.01000),
('fi-005', 'ver-lgbm-213', 'http_method', 0.09000, 5, 0.00000),
('fi-006', 'ver-lgbm-213', 'response_time', 0.08000, 6, -0.01000),
('fi-007', 'ver-lgbm-213', 'request_size', 0.08000, 7, 0.02000),
('fi-008', 'ver-lgbm-213', 'referer', 0.07000, 8, -0.01000),
('fi-009', 'ver-lgbm-213', '5xx_error_rate', 0.06500, 9, 0.01500),
('fi-010', 'ver-lgbm-213', 'session_duration', 0.05500, 10, 0.00500),
('fi-011', 'ver-lgbm-213', 'cookie_count', 0.04000, 11, -0.00500),
('fi-012', 'ver-lgbm-213', 'query_param_count', 0.03000, 12, 0.00000);
