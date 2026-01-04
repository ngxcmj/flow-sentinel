"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const training_model_1 = __importDefault(require("../models/training.model"));
const model_model_1 = __importDefault(require("../models/model.model"));
const model_service_1 = __importDefault(require("./model.service"));
class TrainingService {
    // 创建训练任务
    createTrainingJob(modelId, config, createdBy) {
        return __awaiter(this, void 0, void 0, function* () {
            // 验证模型存在
            const model = yield model_model_1.default.findById(modelId);
            if (!model) {
                throw new Error('模型不存在');
            }
            // 检查是否有正在运行的训练任务
            const runningJobs = yield training_model_1.default.findRunning();
            const modelRunningJob = runningJobs.find(job => job.model_id === modelId);
            if (modelRunningJob) {
                throw new Error('该模型已有正在运行的训练任务');
            }
            // 设置模型状态为训练中
            yield model_model_1.default.updateStatus(modelId, 'training');
            // 创建训练任务
            const jobId = yield training_model_1.default.create({
                model_id: modelId,
                config: config || this.getDefaultConfig(model.type),
                total_epochs: (config === null || config === void 0 ? void 0 : config.epochs) || 100,
                created_by: createdBy
            });
            // 异步启动训练（模拟）
            this.startTrainingAsync(jobId);
            return jobId;
        });
    }
    // 获取默认训练配置
    getDefaultConfig(modelType) {
        switch (modelType) {
            case 'lightgbm':
                return {
                    epochs: 100,
                    learning_rate: 0.05,
                    num_leaves: 31,
                    max_depth: -1,
                    feature_fraction: 0.8,
                    bagging_fraction: 0.8,
                    early_stopping: true,
                    early_stopping_patience: 10
                };
            case 'dense_cnn':
                return {
                    epochs: 50,
                    batch_size: 32,
                    learning_rate: 0.001,
                    optimizer: 'adam',
                    dropout_rate: 0.2,
                    early_stopping: true,
                    early_stopping_patience: 5
                };
            case 'msafen':
                return {
                    epochs: 80,
                    batch_size: 64,
                    learning_rate: 0.0005,
                    optimizer: 'adamw',
                    attention_heads: 8,
                    dilation_rates: [1, 3, 5],
                    early_stopping: true,
                    early_stopping_patience: 8
                };
            default:
                return {
                    epochs: 100,
                    batch_size: 32,
                    learning_rate: 0.001
                };
        }
    }
    // 异步启动训练（模拟训练过程）
    startTrainingAsync(jobId) {
        return __awaiter(this, void 0, void 0, function* () {
            // 使用 setTimeout 模拟异步训练过程
            setTimeout(() => __awaiter(this, void 0, void 0, function* () {
                try {
                    yield this.simulateTraining(jobId);
                }
                catch (error) {
                    console.error('训练任务失败:', error);
                    yield training_model_1.default.fail(jobId, error instanceof Error ? error.message : '未知错误');
                }
            }), 100);
        });
    }
    // 模拟训练过程
    simulateTraining(jobId) {
        return __awaiter(this, void 0, void 0, function* () {
            const job = yield training_model_1.default.findById(jobId);
            if (!job)
                return;
            // 开始训练
            yield training_model_1.default.start(jobId);
            const totalEpochs = job.total_epochs || 100;
            let bestAccuracy = 0;
            // 模拟每个 epoch
            for (let epoch = 1; epoch <= totalEpochs; epoch++) {
                // 检查任务是否被取消
                const currentJob = yield training_model_1.default.findById(jobId);
                if (!currentJob || currentJob.status === 'cancelled') {
                    return;
                }
                // 模拟训练延迟（每个 epoch 约 500ms）
                yield new Promise(resolve => setTimeout(resolve, 500));
                // 模拟损失和准确率
                const progress = Math.round((epoch / totalEpochs) * 100);
                const loss = 0.5 * Math.exp(-epoch / 20) + Math.random() * 0.05;
                const accuracy = 90 + (epoch / totalEpochs) * 7 + Math.random() * 1;
                if (accuracy > bestAccuracy) {
                    bestAccuracy = accuracy;
                }
                // 更新进度
                yield training_model_1.default.updateProgress(jobId, progress, epoch, loss);
            }
            // 训练完成
            yield training_model_1.default.complete(jobId, bestAccuracy);
            // 更新模型性能指标
            const model = yield model_model_1.default.findById(job.model_id);
            if (model) {
                const newVersion = this.incrementVersion(model.version);
                // 创建新版本记录
                const versionId = yield model_service_1.default.createModelVersion(job.model_id, {
                    version: newVersion,
                    accuracy: bestAccuracy,
                    precision_score: bestAccuracy - 2 + Math.random() * 2,
                    recall_score: bestAccuracy + 1 + Math.random() * 1,
                    f1_score: bestAccuracy - 0.5 + Math.random() * 1,
                    training_samples: 2500000 + Math.floor(Math.random() * 500000),
                    training_duration: totalEpochs * 36,
                    changelog: `训练任务 ${jobId} 完成，准确率提升至 ${bestAccuracy.toFixed(2)}%`
                });
                // 更新模型主版本
                yield model_service_1.default.updateModel(job.model_id, {
                    version: newVersion,
                    accuracy: bestAccuracy,
                    precision_score: bestAccuracy - 2 + Math.random() * 2,
                    recall_score: bestAccuracy + 1 + Math.random() * 1,
                    f1_score: bestAccuracy - 0.5 + Math.random() * 1,
                    status: 'standby' // 训练完成后设为待机状态，需要手动激活
                });
                // 生成模拟特征重要性
                yield this.generateFeatureImportance(versionId, model.type);
            }
        });
    }
    // 版本号递增
    incrementVersion(version) {
        const parts = version.split('.');
        if (parts.length === 3) {
            const patch = parseInt(parts[2]) + 1;
            return `${parts[0]}.${parts[1]}.${patch}`;
        }
        return version + '.1';
    }
    // 生成模拟特征重要性
    generateFeatureImportance(versionId, modelType) {
        return __awaiter(this, void 0, void 0, function* () {
            const features = this.getFeaturesByModelType(modelType);
            // 随机生成重要性分数并排序
            const featureImportance = features.map((name, index) => ({
                feature_name: name,
                importance: 0.25 - index * 0.02 + Math.random() * 0.03,
                importance_rank: index + 1,
                change_from_previous: (Math.random() - 0.5) * 0.1
            }));
            // 按重要性排序
            featureImportance.sort((a, b) => b.importance - a.importance);
            featureImportance.forEach((f, i) => f.importance_rank = i + 1);
            yield model_service_1.default.saveFeatureImportance(versionId, featureImportance);
        });
    }
    // 获取模型类型对应的特征列表
    getFeaturesByModelType(modelType) {
        switch (modelType) {
            case 'lightgbm':
                return [
                    'request_frequency', 'user_agent_entropy', 'ip_geolocation',
                    'request_path_length', 'http_method', 'response_time',
                    'request_size', 'referer', '5xx_error_rate', 'session_duration',
                    'cookie_count', 'query_param_count'
                ];
            case 'dense_cnn':
                return [
                    'tcp_flags', 'packet_size', 'payload_pattern', 'connection_state',
                    'header_length', 'fragment_offset', 'ttl_value', 'protocol_type'
                ];
            case 'msafen':
                return [
                    'temporal_pattern', 'burst_frequency', 'long_term_trend',
                    'periodic_signal', 'anomaly_score', 'sequence_length',
                    'cross_correlation', 'spectral_entropy'
                ];
            default:
                return ['feature_1', 'feature_2', 'feature_3', 'feature_4'];
        }
    }
    // 获取训练任务详情
    getTrainingJob(jobId) {
        return __awaiter(this, void 0, void 0, function* () {
            const job = yield training_model_1.default.findById(jobId);
            if (!job)
                return null;
            const model = yield model_model_1.default.findById(job.model_id);
            return Object.assign(Object.assign({}, job), { model_name: model === null || model === void 0 ? void 0 : model.name, model_type: model === null || model === void 0 ? void 0 : model.type });
        });
    }
    // 获取模型的训练任务列表
    getTrainingJobsByModel(modelId) {
        return __awaiter(this, void 0, void 0, function* () {
            return training_model_1.default.findByModelId(modelId);
        });
    }
    // 获取所有训练任务（分页）
    getTrainingJobs() {
        return __awaiter(this, arguments, void 0, function* (page = 0, size = 10, status) {
            const result = yield training_model_1.default.findAll(page, size, status);
            // 补充模型信息
            const jobsWithModel = yield Promise.all(result.jobs.map((job) => __awaiter(this, void 0, void 0, function* () {
                const model = yield model_model_1.default.findById(job.model_id);
                return Object.assign(Object.assign({}, job), { model_name: model === null || model === void 0 ? void 0 : model.name, model_type: model === null || model === void 0 ? void 0 : model.type });
            })));
            return {
                jobs: jobsWithModel,
                total: result.total
            };
        });
    }
    // 取消训练任务
    cancelTrainingJob(jobId) {
        return __awaiter(this, void 0, void 0, function* () {
            const job = yield training_model_1.default.findById(jobId);
            if (!job) {
                throw new Error('训练任务不存在');
            }
            const result = yield training_model_1.default.cancel(jobId);
            if (result) {
                // 恢复模型状态
                yield model_model_1.default.updateStatus(job.model_id, 'standby');
            }
            return result;
        });
    }
    // 获取训练进度
    getTrainingProgress(jobId) {
        return __awaiter(this, void 0, void 0, function* () {
            const job = yield training_model_1.default.findById(jobId);
            if (!job)
                return null;
            return {
                progress: job.progress,
                current_epoch: job.current_epoch,
                total_epochs: job.total_epochs,
                current_loss: job.current_loss ? Number(job.current_loss) : undefined,
                best_accuracy: job.best_accuracy ? Number(job.best_accuracy) : undefined,
                status: job.status
            };
        });
    }
}
exports.default = new TrainingService();
