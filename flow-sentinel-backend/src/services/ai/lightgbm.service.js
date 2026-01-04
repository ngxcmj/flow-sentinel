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
// Python 推理服务地址（可配置）
const PYTHON_SERVICE_URL = process.env.LIGHTGBM_SERVICE_URL || 'http://localhost:5001';
class LightGBMService {
    constructor() {
        this.isServiceAvailable = false;
        this.lastCheckTime = 0;
        this.CHECK_INTERVAL = 60000; // 60秒检查一次服务可用性
    }
    /**
     * 预测异常分数
     * @param data 流量数据
     * @returns 异常分数 (0-1)
     */
    predict(data) {
        return __awaiter(this, void 0, void 0, function* () {
            // 提取特征
            const features = this.extractFeatures(data);
            // 尝试调用 Python 推理服务
            if (yield this.checkServiceAvailable()) {
                try {
                    const result = yield this.callPythonService(features);
                    return result.score;
                }
                catch (error) {
                    console.warn('LightGBM Python 服务调用失败，使用本地模拟:', error);
                }
            }
            // 降级：使用本地规则模拟推理
            return this.localInference(features);
        });
    }
    /**
     * 批量预测
     */
    predictBatch(dataList) {
        return __awaiter(this, void 0, void 0, function* () {
            return Promise.all(dataList.map(data => this.predict(data)));
        });
    }
    /**
     * 获取详细预测结果（包含特征贡献）
     */
    predictDetailed(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const features = this.extractFeatures(data);
            const score = yield this.localInference(features);
            return {
                score,
                is_anomaly: score > 0.5,
                feature_contributions: this.calculateContributions(features, score)
            };
        });
    }
    /**
     * 特征提取 - 直方图分桶技术
     */
    extractFeatures(data) {
        var _a;
        return {
            // 请求频率 (分桶：0-10, 10-50, 50-100, 100+)
            request_frequency: this.bucketize(data.request_frequency || 0, [0, 10, 50, 100, 500]),
            // User-Agent 熵值
            user_agent_entropy: this.calculateEntropy(data.user_agent || ''),
            // HTTP 方法编码 (0: GET/HEAD, 0.5: POST, 1: PUT/DELETE/PATCH)
            method_ratio: this.encodeHttpMethod(data.http_method),
            // 5xx 错误率
            error_5xx_rate: data.http_status && data.http_status >= 500 ? 1 : 0,
            // 响应时间 Z-Score (标准化)
            response_time_zscore: this.normalizeResponseTime(data.response_time || 0),
            // 请求大小标准化
            request_size_normalized: Math.min(data.request_size / 10000, 1),
            // 路径长度
            path_length: Math.min((((_a = data.http_path) === null || _a === void 0 ? void 0 : _a.length) || 0) / 200, 1),
            // 查询参数数量
            param_count: Math.min(data.query_param_count || 0, 20) / 20,
            // 会话持续时间
            session_duration: this.bucketize(data.session_duration || 0, [0, 60, 300, 900, 3600]),
            // IP 请求计数（模拟）
            ip_request_count: this.bucketize(data.request_frequency || 1, [1, 5, 20, 50, 100]),
            // Referer 是否存在
            referer_present: data.referer ? 1 : 0,
            // 异常 User-Agent 标记
            unusual_user_agent: this.isUnusualUserAgent(data.user_agent) ? 1 : 0
        };
    }
    /**
     * 直方图分桶
     */
    bucketize(value, buckets) {
        for (let i = 0; i < buckets.length - 1; i++) {
            if (value >= buckets[i] && value < buckets[i + 1]) {
                return i / (buckets.length - 1);
            }
        }
        return 1; // 超出最大桶
    }
    /**
     * 计算字符串熵值
     */
    calculateEntropy(str) {
        if (!str || str.length === 0)
            return 0;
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
        // 标准化到 0-1 区间
        return Math.min(entropy / 5, 1);
    }
    /**
     * HTTP 方法编码
     */
    encodeHttpMethod(method) {
        if (!method)
            return 0;
        const upperMethod = method.toUpperCase();
        switch (upperMethod) {
            case 'GET':
            case 'HEAD':
            case 'OPTIONS':
                return 0;
            case 'POST':
                return 0.3;
            case 'PUT':
            case 'PATCH':
                return 0.6;
            case 'DELETE':
                return 0.8;
            default:
                return 1; // 未知方法
        }
    }
    /**
     * 响应时间标准化
     */
    normalizeResponseTime(time) {
        // 假设正常响应时间 < 500ms，异常 > 2000ms
        if (time < 100)
            return 0;
        if (time < 500)
            return 0.2;
        if (time < 1000)
            return 0.4;
        if (time < 2000)
            return 0.6;
        if (time < 5000)
            return 0.8;
        return 1;
    }
    /**
     * 检测异常 User-Agent
     */
    isUnusualUserAgent(userAgent) {
        if (!userAgent)
            return true;
        if (userAgent.length < 20)
            return true;
        const suspiciousPatterns = [
            /^curl\//i,
            /^wget\//i,
            /^python/i,
            /^java\//i,
            /^libwww/i,
            /^axios\//i,
            /sqlmap/i,
            /nikto/i,
            /nmap/i,
            /masscan/i
        ];
        return suspiciousPatterns.some(pattern => pattern.test(userAgent));
    }
    /**
     * 本地推理（基于规则的模拟）
     */
    localInference(features) {
        return __awaiter(this, void 0, void 0, function* () {
            // 模拟 LightGBM 的叶子节点投票
            let score = 0;
            let totalWeight = 0;
            // 特征权重（模拟特征重要性）
            const weights = {
                request_frequency: 0.23,
                user_agent_entropy: 0.18,
                method_ratio: 0.09,
                error_5xx_rate: 0.12,
                response_time_zscore: 0.08,
                request_size_normalized: 0.08,
                path_length: 0.05,
                param_count: 0.04,
                session_duration: 0.03,
                ip_request_count: 0.05,
                referer_present: 0.02,
                unusual_user_agent: 0.03
            };
            for (const [key, weight] of Object.entries(weights)) {
                const featureValue = features[key];
                score += featureValue * weight;
                totalWeight += weight;
            }
            // 归一化并添加随机扰动（模拟模型不确定性）
            const normalizedScore = score / totalWeight;
            const noise = (Math.random() - 0.5) * 0.1;
            return Math.max(0, Math.min(1, normalizedScore + noise));
        });
    }
    /**
     * 计算特征贡献
     */
    calculateContributions(features, score) {
        const contributions = {};
        const weights = {
            request_frequency: 0.23,
            user_agent_entropy: 0.18,
            method_ratio: 0.09,
            error_5xx_rate: 0.12,
            response_time_zscore: 0.08,
            request_size_normalized: 0.08,
            path_length: 0.05,
            param_count: 0.04,
            session_duration: 0.03,
            ip_request_count: 0.05,
            referer_present: 0.02,
            unusual_user_agent: 0.03
        };
        for (const [key, weight] of Object.entries(weights)) {
            const featureValue = features[key];
            contributions[key] = featureValue * weight * score;
        }
        return contributions;
    }
    /**
     * 检查 Python 服务可用性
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
     * 调用 Python 推理服务
     */
    callPythonService(features) {
        return __awaiter(this, void 0, void 0, function* () {
            const response = yield axios_1.default.post(`${PYTHON_SERVICE_URL}/predict`, {
                features: Object.values(features)
            }, { timeout: 5000 });
            return response.data;
        });
    }
}
exports.default = new LightGBMService();
