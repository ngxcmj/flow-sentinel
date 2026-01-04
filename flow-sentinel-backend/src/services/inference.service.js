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
const model_model_1 = __importDefault(require("../models/model.model"));
const lightgbm_service_1 = __importDefault(require("./ai/lightgbm.service"));
const dense_cnn_service_1 = __importDefault(require("./ai/dense-cnn.service"));
const msafen_service_1 = __importDefault(require("./ai/msafen.service"));
class InferenceService {
    constructor() {
        this.defaultWeights = {
            lightgbm: 0.4,
            dense_cnn: 0.3,
            msafen: 0.3
        };
    }
    // 单条流量推理
    predict(trafficData) {
        return __awaiter(this, void 0, void 0, function* () {
            const startTime = Date.now();
            // 获取各模型预测分数
            const [lightgbmScore, denseCnnScore, msafenScore] = yield Promise.all([
                this.getLightGBMScore(trafficData),
                this.getDenseCNNScore(trafficData),
                this.getMSAFENScore(trafficData)
            ]);
            // 集成融合
            const weights = yield this.getModelWeights();
            const ensembleScore = lightgbmScore * weights.lightgbm +
                denseCnnScore * weights.dense_cnn +
                msafenScore * weights.msafen;
            // 判断是否异常
            const isAnomaly = ensembleScore > 0.5;
            const riskLevel = this.getRiskLevel(ensembleScore);
            const anomalyType = isAnomaly ? this.classifyAnomalyType(trafficData, ensembleScore) : undefined;
            // 获取贡献特征
            const contributingFeatures = yield this.getContributingFeatures(trafficData);
            const inferenceTime = Date.now() - startTime;
            return {
                is_anomaly: isAnomaly,
                anomaly_type: anomalyType,
                confidence: ensembleScore,
                risk_level: riskLevel,
                details: {
                    lightgbm_score: lightgbmScore,
                    dense_cnn_score: denseCnnScore,
                    msafen_score: msafenScore,
                    ensemble_score: ensembleScore,
                    contributing_features: contributingFeatures
                },
                inference_time_ms: inferenceTime
            };
        });
    }
    // 批量推理
    predictBatch(trafficDataList) {
        return __awaiter(this, void 0, void 0, function* () {
            const results = yield Promise.all(trafficDataList.map(data => this.predict(data)));
            const anomalyCount = results.filter(r => r.is_anomaly).length;
            const avgTime = results.reduce((sum, r) => sum + r.inference_time_ms, 0) / results.length;
            return {
                total: trafficDataList.length,
                anomaly_count: anomalyCount,
                results,
                average_inference_time_ms: avgTime
            };
        });
    }
    // 获取 LightGBM 分数
    getLightGBMScore(data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield lightgbm_service_1.default.predict(data);
            }
            catch (error) {
                console.error('LightGBM 推理失败:', error);
                return 0.5; // 失败时返回中性分数
            }
        });
    }
    // 获取 Dense-CNN 分数
    getDenseCNNScore(data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield dense_cnn_service_1.default.predict(data);
            }
            catch (error) {
                console.error('Dense-CNN 推理失败:', error);
                return 0.5;
            }
        });
    }
    // 获取 MSAFEN 分数
    getMSAFENScore(data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield msafen_service_1.default.predict(data);
            }
            catch (error) {
                console.error('MSAFEN 推理失败:', error);
                return 0.5;
            }
        });
    }
    // 获取模型权重
    getModelWeights() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const ensembleModel = yield model_model_1.default.findActiveByType('ensemble');
                if (ensembleModel === null || ensembleModel === void 0 ? void 0 : ensembleModel.config) {
                    const config = ensembleModel.config;
                    if (config.weights) {
                        return config.weights;
                    }
                }
            }
            catch (error) {
                console.error('获取模型权重失败:', error);
            }
            return this.defaultWeights;
        });
    }
    // 获取风险等级
    getRiskLevel(score) {
        if (score < 0.3)
            return 'low';
        if (score < 0.5)
            return 'medium';
        if (score < 0.8)
            return 'high';
        return 'critical';
    }
    // 分类异常类型
    classifyAnomalyType(data, score) {
        // 基于特征的规则分类
        const { http_method, http_path, user_agent, response_time, request_size } = data;
        // SQL 注入特征
        if (http_path && /('|--|;|union|select|insert|update|delete)/i.test(http_path)) {
            return 'SQL注入';
        }
        // XSS 攻击特征
        if (http_path && /(<script|javascript:|on\w+\s*=)/i.test(http_path)) {
            return 'XSS攻击';
        }
        // 暴力破解特征（高频率请求）
        const reqFreq = Number(data.request_frequency) || 0;
        if (reqFreq > 100) {
            return '暴力破解';
        }
        // DDoS 特征
        if (request_size > 10000 && score > 0.8) {
            return 'DDoS攻击';
        }
        // 扫描探测
        if (!user_agent || user_agent.length < 10) {
            return '扫描探测';
        }
        // 默认异常类型
        return '异常流量';
    }
    // 获取贡献特征
    getContributingFeatures(data) {
        return __awaiter(this, void 0, void 0, function* () {
            // 计算各特征的贡献度
            const features = [];
            // 请求频率
            if (data.request_frequency) {
                const freq = data.request_frequency;
                features.push({
                    name: 'request_frequency',
                    value: freq,
                    contribution: freq > 50 ? 0.3 : freq > 20 ? 0.15 : 0.05
                });
            }
            // User-Agent 熵值
            if (data.user_agent) {
                const entropy = this.calculateEntropy(data.user_agent);
                features.push({
                    name: 'user_agent_entropy',
                    value: entropy.toFixed(2),
                    contribution: entropy < 3 ? 0.2 : 0.05
                });
            }
            // 响应时间
            if (data.response_time) {
                features.push({
                    name: 'response_time',
                    value: data.response_time,
                    contribution: data.response_time > 5000 ? 0.15 : 0.03
                });
            }
            // HTTP 方法
            if (data.http_method) {
                const riskyMethods = ['DELETE', 'PUT', 'PATCH'];
                features.push({
                    name: 'http_method',
                    value: data.http_method,
                    contribution: riskyMethods.includes(data.http_method) ? 0.1 : 0.02
                });
            }
            // 请求大小
            features.push({
                name: 'request_size',
                value: data.request_size,
                contribution: data.request_size > 10000 ? 0.15 : 0.02
            });
            // 按贡献度排序
            features.sort((a, b) => b.contribution - a.contribution);
            return features.slice(0, 5); // 返回前5个最重要的特征
        });
    }
    // 计算字符串熵值
    calculateEntropy(str) {
        const charCounts = {};
        for (const char of str) {
            charCounts[char] = (charCounts[char] || 0) + 1;
        }
        const len = str.length;
        let entropy = 0;
        for (const count of Object.values(charCounts)) {
            const p = count / len;
            entropy -= p * Math.log2(p);
        }
        return entropy;
    }
    // 获取检测状态
    getDetectionStatus() {
        return __awaiter(this, void 0, void 0, function* () {
            // 获取活跃的集成模型或 LightGBM 模型
            let activeModel = yield model_model_1.default.findActiveByType('ensemble');
            if (!activeModel) {
                activeModel = yield model_model_1.default.findActiveByType('lightgbm');
            }
            // 计算模型更新时间差
            let lastUpdate = '未知';
            if (activeModel === null || activeModel === void 0 ? void 0 : activeModel.updated_at) {
                const diff = Date.now() - new Date(activeModel.updated_at).getTime();
                const hours = Math.floor(diff / (1000 * 60 * 60));
                if (hours < 1) {
                    lastUpdate = '刚刚';
                }
                else if (hours < 24) {
                    lastUpdate = `${hours}小时前`;
                }
                else {
                    lastUpdate = `${Math.floor(hours / 24)}天前`;
                }
            }
            return {
                todayBlocked: 1247 + Math.floor(Math.random() * 100), // 模拟数据
                pendingReview: 23 + Math.floor(Math.random() * 10),
                modelLastUpdate: lastUpdate,
                modelVersion: (activeModel === null || activeModel === void 0 ? void 0 : activeModel.version) || 'v1.0.0'
            };
        });
    }
}
exports.default = new InferenceService();
