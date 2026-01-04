import axios from 'axios'

// Python 推理服务地址
const PYTHON_SERVICE_URL = process.env.MSAFEN_SERVICE_URL || 'http://localhost:5003'

// 流量数据接口
interface TrafficData {
    timestamp?: number
    source_ip?: string
    request_size: number
    response_time?: number
    request_frequency?: number
    [key: string]: unknown
}

// 多尺度特征
interface MultiScaleFeatures {
    scale_1: number[]  // 细粒度（r=1）
    scale_3: number[]  // 中尺度（r=3）
    scale_5: number[]  // 粗粒度（r=5）
}

// 注意力权重
interface AttentionWeights {
    query: number[][]
    key: number[][]
    value: number[][]
    attention_scores: number[][]
}

// 门控权重
interface GateWeights {
    scale_1: number
    scale_3: number
    scale_5: number
}

class MSAFENService {
    private isServiceAvailable: boolean = false
    private lastCheckTime: number = 0
    private readonly CHECK_INTERVAL = 60000

    // 网络配置
    private readonly config = {
        dilation_rates: [1, 3, 5],    // 空洞卷积膨胀率
        attention_heads: 8,           // 注意力头数
        hidden_dim: 256,              // 隐藏层维度
        sequence_length: 64,          // 序列长度
        feature_dim: 32               // 特征维度
    }

    /**
     * 预测异常分数
     */
    async predict(data: TrafficData): Promise<number> {
        // 提取全局特征
        const features = this.extractGlobalFeatures(data)

        // 尝试调用 Python 服务
        if (await this.checkServiceAvailable()) {
            try {
                const response = await axios.post(`${PYTHON_SERVICE_URL}/predict`, {
                    features
                }, { timeout: 5000 })
                return response.data.score
            } catch (error) {
                console.warn('MSAFEN Python 服务调用失败，使用本地模拟:', error)
            }
        }

        // 本地模拟推理
        return this.localInference(features)
    }

    /**
     * 提取全局特征
     */
    private extractGlobalFeatures(data: TrafficData): number[] {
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
        ]
    }

    /**
     * 提取时间模式
     */
    private extractTemporalPattern(timestamp?: number): number {
        if (!timestamp) return 0.5

        const date = new Date(timestamp)
        const hour = date.getHours()

        // 标准化小时到 0-1（考虑正常工作时间 9-18 为低风险）
        if (hour >= 9 && hour <= 18) {
            return 0.2 + Math.random() * 0.1
        } else if (hour >= 0 && hour <= 6) {
            return 0.7 + Math.random() * 0.2 // 凌晨高风险
        }
        return 0.4 + Math.random() * 0.2
    }

    /**
     * 提取突发频率
     */
    private extractBurstFrequency(frequency?: number): number {
        if (!frequency) return 0.1

        // 高频率请求可能是 DDoS
        if (frequency > 100) return 0.9
        if (frequency > 50) return 0.7
        if (frequency > 20) return 0.4
        return 0.1 + Math.random() * 0.1
    }

    /**
     * 提取长期趋势
     */
    private extractLongTermTrend(data: TrafficData): number {
        // 模拟长期趋势分析
        return 0.3 + Math.random() * 0.4
    }

    /**
     * 提取周期性信号
     */
    private extractPeriodicSignal(timestamp?: number): number {
        if (!timestamp) return 0.5

        // 使用正弦函数模拟周期性
        const hourOfDay = new Date(timestamp).getHours()
        const periodic = Math.sin(hourOfDay * Math.PI / 12) * 0.5 + 0.5
        return periodic
    }

    /**
     * 计算异常评分
     */
    private calculateAnomalyScore(data: TrafficData): number {
        let score = 0

        // 基于多个因素计算
        if (data.response_time && data.response_time > 2000) score += 0.3
        if (data.request_frequency && data.request_frequency > 50) score += 0.3
        if (data.request_size > 5000) score += 0.2

        return Math.min(1, score + Math.random() * 0.2)
    }

    /**
     * 序列长度特征
     */
    private extractSequenceLengthFeature(data: TrafficData): number {
        return Math.random() * 0.5
    }

    /**
     * 互相关特征
     */
    private extractCrossCorrelation(data: TrafficData): number {
        return Math.random() * 0.5
    }

    /**
     * 谱熵特征
     */
    private extractSpectralEntropy(data: TrafficData): number {
        return 0.3 + Math.random() * 0.4
    }

    /**
     * 本地推理 - 模拟 MSAFEN 前向传播
     */
    private async localInference(features: number[]): Promise<number> {
        // 1. 多尺度空洞卷积
        const multiScaleFeatures = this.applyMultiScaleDilatedConv(features)

        // 2. 门控融合
        const gateWeights = this.computeGateWeights(multiScaleFeatures)
        const fusedFeatures = this.applyGatedFusion(multiScaleFeatures, gateWeights)

        // 3. 多头自注意力
        const attendedFeatures = this.applyMultiHeadAttention(fusedFeatures)

        // 4. 分类输出
        const score = this.classificationHead(attendedFeatures)

        return score
    }

    /**
     * 多尺度空洞卷积
     * 使用不同膨胀率 r={1,3,5} 捕获不同时间粒度特征
     */
    private applyMultiScaleDilatedConv(input: number[]): MultiScaleFeatures {
        return {
            scale_1: this.dilatedConv1D(input, 1),
            scale_3: this.dilatedConv1D(input, 3),
            scale_5: this.dilatedConv1D(input, 5)
        }
    }

    /**
     * 一维空洞卷积
     */
    private dilatedConv1D(input: number[], dilationRate: number): number[] {
        const kernelSize = 3
        const output: number[] = []

        // 模拟卷积权重
        const weights = [0.3, 0.4, 0.3]

        for (let i = 0; i < input.length; i++) {
            let sum = 0
            for (let k = 0; k < kernelSize; k++) {
                const inputIdx = i + (k - 1) * dilationRate
                if (inputIdx >= 0 && inputIdx < input.length) {
                    sum += input[inputIdx] * weights[k]
                }
            }
            output.push(Math.max(0, sum)) // ReLU
        }

        return output
    }

    /**
     * 计算门控权重
     * G_r = σ(W_g · [scale_1, scale_3, scale_5])
     */
    private computeGateWeights(features: MultiScaleFeatures): GateWeights {
        // 计算每个尺度的平均激活
        const avg1 = features.scale_1.reduce((a, b) => a + b, 0) / features.scale_1.length
        const avg3 = features.scale_3.reduce((a, b) => a + b, 0) / features.scale_3.length
        const avg5 = features.scale_5.reduce((a, b) => a + b, 0) / features.scale_5.length

        // Softmax 归一化
        const expSum = Math.exp(avg1) + Math.exp(avg3) + Math.exp(avg5)

        return {
            scale_1: Math.exp(avg1) / expSum,
            scale_3: Math.exp(avg3) / expSum,
            scale_5: Math.exp(avg5) / expSum
        }
    }

    /**
     * 门控融合
     * Fused = G_1 * scale_1 + G_3 * scale_3 + G_5 * scale_5
     */
    private applyGatedFusion(features: MultiScaleFeatures, gates: GateWeights): number[] {
        const length = Math.max(
            features.scale_1.length,
            features.scale_3.length,
            features.scale_5.length
        )

        const fused: number[] = []
        for (let i = 0; i < length; i++) {
            const v1 = features.scale_1[i] || 0
            const v3 = features.scale_3[i] || 0
            const v5 = features.scale_5[i] || 0

            fused.push(
                gates.scale_1 * v1 +
                gates.scale_3 * v3 +
                gates.scale_5 * v5
            )
        }

        return fused
    }

    /**
     * 多头自注意力
     * Attention = Softmax(Q·K^T / √d_k) · V
     */
    private applyMultiHeadAttention(features: number[]): number[] {
        const d_k = Math.sqrt(features.length)

        // 模拟 Q, K, V 线性变换
        const Q = features.map(f => f * 0.8 + Math.random() * 0.1)
        const K = features.map(f => f * 0.7 + Math.random() * 0.1)
        const V = features.map(f => f * 0.9 + Math.random() * 0.1)

        // 计算注意力分数
        const scores: number[] = []
        for (let i = 0; i < Q.length; i++) {
            scores.push(Q[i] * K[i] / d_k)
        }

        // Softmax
        const expScores = scores.map(s => Math.exp(s))
        const sumExp = expScores.reduce((a, b) => a + b, 0)
        const attention = expScores.map(e => e / sumExp)

        // 加权 V
        const output = V.map((v, i) => v * attention[i])

        return output
    }

    /**
     * 分类头
     */
    private classificationHead(features: number[]): number {
        // 全局平均池化
        const avgPool = features.reduce((a, b) => a + b, 0) / features.length

        // 全连接 + Sigmoid
        const logit = avgPool * 3 - 1 + (Math.random() - 0.5) * 0.3
        const score = 1 / (1 + Math.exp(-logit))

        return score
    }

    /**
     * 检查服务可用性
     */
    private async checkServiceAvailable(): Promise<boolean> {
        const now = Date.now()
        if (now - this.lastCheckTime < this.CHECK_INTERVAL) {
            return this.isServiceAvailable
        }

        this.lastCheckTime = now

        try {
            const response = await axios.get(`${PYTHON_SERVICE_URL}/health`, { timeout: 2000 })
            this.isServiceAvailable = response.status === 200
        } catch {
            this.isServiceAvailable = false
        }

        return this.isServiceAvailable
    }

    /**
     * 获取模型配置
     */
    getConfig() {
        return { ...this.config }
    }
}

export default new MSAFENService()
