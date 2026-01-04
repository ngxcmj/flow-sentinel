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
const PYTHON_SERVICE_URL = process.env.DENSE_CNN_SERVICE_URL || 'http://localhost:5002';
class DenseCNNService {
    constructor() {
        this.isServiceAvailable = false;
        this.lastCheckTime = 0;
        this.CHECK_INTERVAL = 60000;
        // 网络配置
        this.config = {
            growth_rate: 32, // 每层增长的通道数
            num_layers: 4, // 密集块层数
            kernel_size: 3, // 卷积核大小
            input_channels: 8, // 输入通道数
            compression_factor: 0.5 // 过渡层压缩因子
        };
    }
    /**
     * 预测异常分数
     */
    predict(data) {
        return __awaiter(this, void 0, void 0, function* () {
            // 提取局部特征
            const features = this.extractLocalFeatures(data);
            // 尝试调用 Python 服务
            if (yield this.checkServiceAvailable()) {
                try {
                    const response = yield axios_1.default.post(`${PYTHON_SERVICE_URL}/predict`, {
                        features
                    }, { timeout: 5000 });
                    return response.data.score;
                }
                catch (error) {
                    console.warn('Dense-CNN Python 服务调用失败，使用本地模拟:', error);
                }
            }
            // 本地模拟推理
            return this.localInference(features);
        });
    }
    /**
     * 提取局部特征
     */
    extractLocalFeatures(data) {
        return {
            // TCP 标志位模式（模拟 8 维特征）
            tcp_flags_pattern: this.extractTCPFlagsPattern(data),
            // 数据包大小序列
            packet_size_sequence: this.extractPacketSizeSequence(data),
            // 负载模式
            payload_pattern: this.extractPayloadPattern(data),
            // 连接状态
            connection_state: this.extractConnectionState(data),
            // 头部特征
            header_features: this.extractHeaderFeatures(data),
            // 协议特征
            protocol_features: this.extractProtocolFeatures(data)
        };
    }
    /**
     * 提取 TCP 标志位模式
     */
    extractTCPFlagsPattern(data) {
        // 模拟 TCP 标志位特征 [SYN, ACK, FIN, RST, PSH, URG, ECE, CWR]
        const basePattern = [0, 0, 0, 0, 0, 0, 0, 0];
        // 根据协议类型调整
        if (data.protocol === 'TCP') {
            basePattern[0] = 0.8; // SYN
            basePattern[1] = 0.9; // ACK
        }
        // 添加噪声
        return basePattern.map(v => Math.min(1, Math.max(0, v + (Math.random() - 0.5) * 0.2)));
    }
    /**
     * 提取数据包大小序列
     */
    extractPacketSizeSequence(data) {
        // 模拟 8 个连续数据包大小（标准化到 0-1）
        const baseSize = data.request_size / 10000;
        const sequence = [];
        for (let i = 0; i < 8; i++) {
            const variation = (Math.random() - 0.5) * 0.2;
            sequence.push(Math.min(1, Math.max(0, baseSize + variation)));
        }
        return sequence;
    }
    /**
     * 提取负载模式
     */
    extractPayloadPattern(data) {
        // 8 维负载模式特征
        return Array(8).fill(0).map(() => Math.random() * 0.5);
    }
    /**
     * 提取连接状态
     */
    extractConnectionState(data) {
        // 连接状态编码 [ESTABLISHED, SYN_SENT, SYN_RECV, FIN_WAIT, CLOSE_WAIT, TIME_WAIT, CLOSED, LISTEN]
        const states = [0.8, 0.1, 0.05, 0.02, 0.01, 0.01, 0.005, 0.005];
        return states.map(s => s + (Math.random() - 0.5) * 0.1);
    }
    /**
     * 提取头部特征
     */
    extractHeaderFeatures(data) {
        return [
            (data.source_port || 0) / 65535,
            (data.dest_port || 0) / 65535,
            data.request_size / 10000,
            (data.response_size || 0) / 10000,
            Math.random() * 0.3, // TTL (normalized)
            Math.random() * 0.2, // Fragment offset
            Math.random() * 0.5, // Window size (normalized)
            Math.random() * 0.3 // Checksum indicator
        ];
    }
    /**
     * 提取协议特征
     */
    extractProtocolFeatures(data) {
        var _a;
        // 协议类型独热编码 [TCP, UDP, ICMP, HTTP, HTTPS, DNS, SSH, OTHER]
        const features = [0, 0, 0, 0, 0, 0, 0, 0];
        switch ((_a = data.protocol) === null || _a === void 0 ? void 0 : _a.toUpperCase()) {
            case 'TCP':
                features[0] = 1;
                break;
            case 'UDP':
                features[1] = 1;
                break;
            case 'ICMP':
                features[2] = 1;
                break;
            case 'HTTP':
                features[3] = 1;
                break;
            case 'HTTPS':
                features[4] = 1;
                break;
            case 'DNS':
                features[5] = 1;
                break;
            case 'SSH':
                features[6] = 1;
                break;
            default:
                features[7] = 1;
        }
        return features;
    }
    /**
     * 本地推理 - 模拟 Dense-CNN 前向传播
     */
    localInference(features) {
        return __awaiter(this, void 0, void 0, function* () {
            // 将所有特征拼接为输入向量
            const inputVector = [
                ...features.tcp_flags_pattern,
                ...features.packet_size_sequence,
                ...features.payload_pattern,
                ...features.connection_state,
                ...features.header_features,
                ...features.protocol_features
            ];
            // 模拟密集块处理
            const denseOutput = this.simulateDenseBlock(inputVector);
            // 模拟分类头
            const score = this.simulateClassificationHead(denseOutput.concatenated);
            return score;
        });
    }
    /**
     * 模拟密集块 - 密集连接特征复用
     * X_L = H_L([X_0, X_1, ..., X_{L-1}])
     */
    simulateDenseBlock(input) {
        const layerOutputs = [input];
        let currentFeatures = input;
        for (let layer = 0; layer < this.config.num_layers; layer++) {
            // 拼接所有之前层的输出
            const concatenated = layerOutputs.flat();
            // 模拟 3x3 卷积 + BN + ReLU
            const newFeatures = this.simulateConvBNReLU(concatenated, this.config.growth_rate, 'valid');
            layerOutputs.push(newFeatures);
            currentFeatures = [...currentFeatures, ...newFeatures];
        }
        return {
            layer_outputs: layerOutputs,
            concatenated: currentFeatures
        };
    }
    /**
     * 模拟卷积 + 批归一化 + ReLU
     */
    simulateConvBNReLU(input, outputChannels, convType) {
        const output = [];
        // 简化的卷积模拟
        for (let i = 0; i < outputChannels; i++) {
            // 模拟卷积核权重
            const weights = input.map(() => (Math.random() - 0.5) * 0.2);
            let sum = 0;
            for (let j = 0; j < input.length; j++) {
                sum += input[j] * weights[j];
            }
            // 批归一化（简化）
            const normalized = (sum - 0) / 1;
            // ReLU 激活
            output.push(Math.max(0, normalized));
        }
        return output;
    }
    /**
     * 模拟分类头
     */
    simulateClassificationHead(features) {
        // 全局平均池化
        const pooled = features.reduce((a, b) => a + b, 0) / features.length;
        // 全连接层 + Sigmoid
        const logit = pooled * 2 - 0.5 + (Math.random() - 0.5) * 0.2;
        const score = 1 / (1 + Math.exp(-logit));
        return score;
    }
    /**
     * 应用因果卷积（用于实时检测）
     * 确保输出只依赖当前及之前的输入
     */
    applyCausalConvolution(sequence, kernelSize = 3) {
        const output = [];
        const padding = kernelSize - 1;
        // 左侧零填充
        const paddedSequence = [...Array(padding).fill(0), ...sequence];
        for (let i = padding; i < paddedSequence.length; i++) {
            let sum = 0;
            for (let k = 0; k < kernelSize; k++) {
                sum += paddedSequence[i - k] * (1 / kernelSize);
            }
            output.push(sum);
        }
        return output;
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
}
exports.default = new DenseCNNService();
