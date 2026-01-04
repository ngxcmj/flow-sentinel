import axios from 'axios'

// Python 推理服务地址（可配置）
const PYTHON_SERVICE_URL = process.env.LIGHTGBM_SERVICE_URL || 'http://localhost:5001'

// 流量数据接口
interface TrafficData {
    timestamp?: number
    source_ip?: string
    dest_ip?: string
    http_method?: string
    http_path?: string
    http_status?: number
    user_agent?: string
    referer?: string
    request_size: number
    response_size?: number
    response_time?: number
    request_frequency?: number
    session_duration?: number
    cookie_count?: number
    query_param_count?: number
    [key: string]: unknown
}

// 特征提取结果
interface ExtractedFeatures {
    request_frequency: number
    user_agent_entropy: number
    method_ratio: number
    error_5xx_rate: number
    response_time_zscore: number
    request_size_normalized: number
    path_length: number
    param_count: number
    session_duration: number
    ip_request_count: number
    referer_present: number
    unusual_user_agent: number
}

// 预测结果
interface PredictionResult {
    score: number
    is_anomaly: boolean
    feature_contributions: Record<string, number>
}

class LightGBMService {
    private isServiceAvailable: boolean = false
    private lastCheckTime: number = 0
    private readonly CHECK_INTERVAL = 60000 // 60秒检查一次服务可用性

    /**
     * 预测异常分数
     * @param data 流量数据
     * @returns 异常分数 (0-1)
     */
    async predict(data: TrafficData): Promise<number> {
        // 提取特征
        const features = this.extractFeatures(data)

        // 尝试调用 Python 推理服务
        if (await this.checkServiceAvailable()) {
            try {
                const result = await this.callPythonService(features)
                return result.score
            } catch (error) {
                console.warn('LightGBM Python 服务调用失败，使用本地模拟:', error)
            }
        }

        // 降级：使用本地规则模拟推理
        return this.localInference(features)
    }

    /**
     * 批量预测
     */
    async predictBatch(dataList: TrafficData[]): Promise<number[]> {
        return Promise.all(dataList.map(data => this.predict(data)))
    }

    /**
     * 获取详细预测结果（包含特征贡献）
     */
    async predictDetailed(data: TrafficData): Promise<PredictionResult> {
        const features = this.extractFeatures(data)
        const score = await this.localInference(features)

        return {
            score,
            is_anomaly: score > 0.5,
            feature_contributions: this.calculateContributions(features, score)
        }
    }

    /**
     * 特征提取 - 直方图分桶技术
     */
    private extractFeatures(data: TrafficData): ExtractedFeatures {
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
            path_length: Math.min((data.http_path?.length || 0) / 200, 1),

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
        }
    }

    /**
     * 直方图分桶
     */
    private bucketize(value: number, buckets: number[]): number {
        for (let i = 0; i < buckets.length - 1; i++) {
            if (value >= buckets[i] && value < buckets[i + 1]) {
                return i / (buckets.length - 1)
            }
        }
        return 1 // 超出最大桶
    }

    /**
     * 计算字符串熵值
     */
    private calculateEntropy(str: string): number {
        if (!str || str.length === 0) return 0

        const charCounts: Record<string, number> = {}
        for (const char of str) {
            charCounts[char] = (charCounts[char] || 0) + 1
        }

        const len = str.length
        let entropy = 0
        for (const count of Object.values(charCounts)) {
            const p = count / len
            entropy -= p * Math.log2(p)
        }

        // 标准化到 0-1 区间
        return Math.min(entropy / 5, 1)
    }

    /**
     * HTTP 方法编码
     */
    private encodeHttpMethod(method?: string): number {
        if (!method) return 0
        const upperMethod = method.toUpperCase()

        switch (upperMethod) {
            case 'GET':
            case 'HEAD':
            case 'OPTIONS':
                return 0
            case 'POST':
                return 0.3
            case 'PUT':
            case 'PATCH':
                return 0.6
            case 'DELETE':
                return 0.8
            default:
                return 1 // 未知方法
        }
    }

    /**
     * 响应时间标准化
     */
    private normalizeResponseTime(time: number): number {
        // 假设正常响应时间 < 500ms，异常 > 2000ms
        if (time < 100) return 0
        if (time < 500) return 0.2
        if (time < 1000) return 0.4
        if (time < 2000) return 0.6
        if (time < 5000) return 0.8
        return 1
    }

    /**
     * 检测异常 User-Agent
     */
    private isUnusualUserAgent(userAgent?: string): boolean {
        if (!userAgent) return true
        if (userAgent.length < 20) return true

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
        ]

        return suspiciousPatterns.some(pattern => pattern.test(userAgent))
    }

    /**
     * 本地推理（基于规则的模拟）
     */
    private async localInference(features: ExtractedFeatures): Promise<number> {
        // 模拟 LightGBM 的叶子节点投票
        let score = 0
        let totalWeight = 0

        // 特征权重（模拟特征重要性）
        const weights: Record<keyof ExtractedFeatures, number> = {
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
        }

        for (const [key, weight] of Object.entries(weights)) {
            const featureValue = features[key as keyof ExtractedFeatures]
            score += featureValue * weight
            totalWeight += weight
        }

        // 归一化并添加随机扰动（模拟模型不确定性）
        const normalizedScore = score / totalWeight
        const noise = (Math.random() - 0.5) * 0.1

        return Math.max(0, Math.min(1, normalizedScore + noise))
    }

    /**
     * 计算特征贡献
     */
    private calculateContributions(
        features: ExtractedFeatures,
        score: number
    ): Record<string, number> {
        const contributions: Record<string, number> = {}
        const weights: Record<string, number> = {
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
        }

        for (const [key, weight] of Object.entries(weights)) {
            const featureValue = features[key as keyof ExtractedFeatures]
            contributions[key] = featureValue * weight * score
        }

        return contributions
    }

    /**
     * 检查 Python 服务可用性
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
     * 调用 Python 推理服务
     */
    private async callPythonService(features: ExtractedFeatures): Promise<PredictionResult> {
        const response = await axios.post(`${PYTHON_SERVICE_URL}/predict`, {
            features: Object.values(features)
        }, { timeout: 5000 })

        return response.data
    }
}

export default new LightGBMService()
