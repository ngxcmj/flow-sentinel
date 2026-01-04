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
const axios_1 = __importDefault(require("axios"));
// Python 推理服务地址
const PYTHON_SERVICE_URL = process.env.MSAFEN_SERVICE_URL || 'http://localhost:5003';
class MSAFENService {
    constructor() {
        this.isServiceAvailable = false;
        this.lastCheckTime = 0;
        this.CHECK_INTERVAL = 60000;
        // 网络配置
        this.config = {
            dilation_rates: [1, 3, 5], // 空洞卷积膨胀率
            attention_heads: 8, // 注意力头数
            hidden_dim: 256, // 隐藏层维度
            sequence_length: 64, // 序列长度
            feature_dim: 32 // 特征维度
        };
    }
    /**
     * 预测异常分数
     */
    predict(data) {
        return __awaiter(this, void 0, void 0, function* () {
            // 提取全局特征
            const features = this.extractGlobalFeatures(data);
            // 尝试调用 Python 服务
            if (yield this.checkServiceAvailable()) {
                try {
                    const response = yield axios_1.default.post(`${PYTHON_SERVICE_URL}/predict`, {
                        features
                    }, { timeout: 5000 });
                    return response.data.score;
                }
                catch (error) {
                    console.warn('MSAFEN Python 服务调用失败，使用本地模拟:', error);
                }
            }
            // 本地模拟推理
            return this.localInference(features);
        });
    }
    /**
     * 提取全局特征
     */
    extractGlobalFeatures(data) {
        return [
            // 时间模式特征
            this.extractTemporalPattern(data.timestamp),
            // 突发频率
            this.extractBurstFrequency(data.request_frequency),
            // 长期趋势
            this.extractLongTermTrend(data),
            // 周期性信号
            this.extractPeriodicSignal(data.timestamp),
            // 异常评分
            this.calculateAnomalyScore(data),
            // 序列长度特征
            this.extractSequenceLengthFeature(data),
            // 互相关特征
            this.extractCrossCorrelation(data),
            // 谱熵
            this.extractSpectralEntropy(data)
        ];
    }
    /**
     * 提取时间模式
     */
    extractTemporalPattern(timestamp) {
        if (!timestamp)
            return 0.5;
        const date = new Date(timestamp);
        const hour = date.getHours();
        // 标准化小时到 0-1（考虑正常工作时间 9-18 为低风险）
        if (hour >= 9 && hour <= 18) {
            return 0.2 + Math.random() * 0.1;
        }
        else if (hour >= 0 && hour <= 6) {
            return 0.7 + Math.random() * 0.2; // 凌晨高风险
        }
        return 0.4 + Math.random() * 0.2;
    }
    /**
     * 提取突发频率
     */
    extractBurstFrequency(frequency) {
        if (!frequency)
            return 0.1;
        // 高频率请求可能是 DDoS
        if (frequency > 100)
            return 0.9;
        if (frequency > 50)
            return 0.7;
        if (frequency > 20)
            return 0.4;
        return 0.1 + Math.random() * 0.1;
    }
    /**
     * 提取长期趋势
     */
    extractLongTermTrend(data) {
        // 模拟长期趋势分析
        return 0.3 + Math.random() * 0.4;
    }
    /**
     * 提取周期性信号
     */
    extractPeriodicSignal(timestamp) {
        if (!timestamp)
            return 0.5;
        // 使用正弦函数模拟周期性
        const hourOfDay = new Date(timestamp).getHours();
        const periodic = Math.sin(hourOfDay * Math.PI / 12) * 0.5 + 0.5;
        return periodic;
    }
    /**
     * 计算异常评分
     */
    calculateAnomalyScore(data) {
        let score = 0;
        // 基于多个因素计算
        if (data.response_time && data.response_time > 2000)
            score += 0.3;
        if (data.request_frequency && data.request_frequency > 50)
            score += 0.3;
        if (data.request_size > 5000)
            score += 0.2;
        return Math.min(1, score + Math.random() * 0.2);
    }
    /**
     * 序列长度特征
     */
    extractSequenceLengthFeature(data) {
        return Math.random() * 0.5;
    }
    /**
     * 互相关特征
     */
    extractCrossCorrelation(data) {
        return Math.random() * 0.5;
    }
    /**
     * 谱熵特征
     */
    extractSpectralEntropy(data) {
        return 0.3 + Math.random() * 0.4;
    }
    /**
     * 本地推理 - 模拟 MSAFEN 前向传播
     */
    localInference(features) {
        return __awaiter(this, void 0, void 0, function* () {
            // 1. 多尺度空洞卷积
            const multiScaleFeatures = this.applyMultiScaleDilatedConv(features);
            // 2. 门控融合
            const gateWeights = this.computeGateWeights(multiScaleFeatures);
            const fusedFeatures = this.applyGatedFusion(multiScaleFeatures, gateWeights);
            // 3. 多头自注意力
            const attendedFeatures = this.applyMultiHeadAttention(fusedFeatures);
            // 4. 分类输出
            const score = this.classificationHead(attendedFeatures);
            return score;
        });
    }
    /**
     * 多尺度空洞卷积
     * 使用不同膨胀率 r={1,3,5} 捕获不同时间粒度特征
     */
    applyMultiScaleDilatedConv(input) {
        return {
            scale_1: this.dilatedConv1D(input, 1),
            scale_3: this.dilatedConv1D(input, 3),
            scale_5: this.dilatedConv1D(input, 5)
        };
    }
    /**
     * 一维空洞卷积
     */
    dilatedConv1D(input, dilationRate) {
        const kernelSize = 3;
        const output = [];
        // 模拟卷积权重
        const weights = [0.3, 0.4, 0.3];
        for (let i = 0; i < input.length; i++) {
            let sum = 0;
            for (let k = 0; k < kernelSize; k++) {
                const inputIdx = i + (k - 1) * dilationRate;
                if (inputIdx >= 0 && inputIdx < input.length) {
                    sum += input[inputIdx] * weights[k];
                }
            }
            output.push(Math.max(0, sum)); // ReLU
        }
        return output;
    }
    /**
     * 计算门控权重
     * G_r = σ(W_g · [scale_1, scale_3, scale_5])
     */
    computeGateWeights(features) {
        // 计算每个尺度的平均激活
        const avg1 = features.scale_1.reduce((a, b) => a + b, 0) / features.scale_1.length;
        const avg3 = features.scale_3.reduce((a, b) => a + b, 0) / features.scale_3.length;
        const avg5 = features.scale_5.reduce((a, b) => a + b, 0) / features.scale_5.length;
        // Softmax 归一化
        const expSum = Math.exp(avg1) + Math.exp(avg3) + Math.exp(avg5);
        return {
            scale_1: Math.exp(avg1) / expSum,
            scale_3: Math.exp(avg3) / expSum,
            scale_5: Math.exp(avg5) / expSum
        };
    }
    /**
     * 门控融合
     * Fused = G_1 * scale_1 + G_3 * scale_3 + G_5 * scale_5
     */
    applyGatedFusion(features, gates) {
        const length = Math.max(features.scale_1.length, features.scale_3.length, features.scale_5.length);
        const fused = [];
        for (let i = 0; i < length; i++) {
            const v1 = features.scale_1[i] || 0;
            const v3 = features.scale_3[i] || 0;
            const v5 = features.scale_5[i] || 0;
            fused.push(gates.scale_1 * v1 +
                gates.scale_3 * v3 +
                gates.scale_5 * v5);
        }
        return fused;
    }
    /**
     * 多头自注意力
     * Attention = Softmax(Q·K^T / √d_k) · V
     */
    applyMultiHeadAttention(features) {
        const d_k = Math.sqrt(features.length);
        // 模拟 Q, K, V 线性变换
        const Q = features.map(f => f * 0.8 + Math.random() * 0.1);
        const K = features.map(f => f * 0.7 + Math.random() * 0.1);
        const V = features.map(f => f * 0.9 + Math.random() * 0.1);
        // 计算注意力分数
        const scores = [];
        for (let i = 0; i < Q.length; i++) {
            scores.push(Q[i] * K[i] / d_k);
        }
        // Softmax
        const expScores = scores.map(s => Math.exp(s));
        const sumExp = expScores.reduce((a, b) => a + b, 0);
        const attention = expScores.map(e => e / sumExp);
        // 加权 V
        const output = V.map((v, i) => v * attention[i]);
        return output;
    }
    /**
     * 分类头
     */
    classificationHead(features) {
        // 全局平均池化
        const avgPool = features.reduce((a, b) => a + b, 0) / features.length;
        // 全连接 + Sigmoid
        const logit = avgPool * 3 - 1 + (Math.random() - 0.5) * 0.3;
        const score = 1 / (1 + Math.exp(-logit));
        return score;
    }
    /**
     * 检查服务可用性
     */
    checkServiceAvailable() {
        return __awaiter(this, void 0, void 0, function* () {
            const now = Date.now();
            if (now - this.lastCheckTime < this.CHECK_INTERVAL) {
                return this.isServiceAvailable;
            }
            this.lastCheckTime = now;
            try {
                const response = yield axios_1.default.get(`${PYTHON_SERVICE_URL}/health`, { timeout: 2000 });
                this.isServiceAvailable = response.status === 200;
            }
            catch (_a) {
                this.isServiceAvailable = false;
            }
            return this.isServiceAvailable;
        });
    }
    /**
     * 获取模型配置
     */
    getConfig() {
        return Object.assign({}, this.config);
    }
}
exports.default = new MSAFENService();
