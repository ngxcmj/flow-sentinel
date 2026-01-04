import ModelModel, { Model } from '../models/model.model'
import LightGBMService from './ai/lightgbm.service'
import DenseCNNService from './ai/dense-cnn.service'
import MSAFENService from './ai/msafen.service'

// 流量数据接口
export interface TrafficData {
    timestamp: number
    source_ip: string
    dest_ip: string
    source_port: number
    dest_port: number
    protocol: string
    http_method?: string
    http_path?: string
    http_status?: number
    user_agent?: string
    referer?: string
    request_size: number
    response_size: number
    response_time: number
    session_id?: string
    [key: string]: unknown
}

// 推理结果接口
export interface InferenceResult {
    is_anomaly: boolean
    anomaly_type?: string
    confidence: number
    risk_level: 'low' | 'medium' | 'high' | 'critical'
    details: {
        lightgbm_score?: number
        dense_cnn_score?: number
        msafen_score?: number
        ensemble_score: number
        contributing_features?: Array<{
            name: string
            value: unknown
            contribution: number
        }>
    }
    inference_time_ms: number
}

// 批量推理结果
export interface BatchInferenceResult {
    total: number
    anomaly_count: number
    results: InferenceResult[]
    average_inference_time_ms: number
}

// 模型权重配置
interface ModelWeights {
    lightgbm: number
    dense_cnn: number
    msafen: number
}

class InferenceService {
    private defaultWeights: ModelWeights = {
        lightgbm: 0.4,
        dense_cnn: 0.3,
        msafen: 0.3
    }

    // 单条流量推理
    async predict(trafficData: TrafficData): Promise<InferenceResult> {
        const startTime = Date.now()

        // 获取各模型预测分数
        const [lightgbmScore, denseCnnScore, msafenScore] = await Promise.all([
            this.getLightGBMScore(trafficData),
            this.getDenseCNNScore(trafficData),
            this.getMSAFENScore(trafficData)
        ])

        // 集成融合
        const weights = await this.getModelWeights()
        const ensembleScore =
            lightgbmScore * weights.lightgbm +
            denseCnnScore * weights.dense_cnn +
            msafenScore * weights.msafen

        // 判断是否异常
        const isAnomaly = ensembleScore > 0.5
        const riskLevel = this.getRiskLevel(ensembleScore)
        const anomalyType = isAnomaly ? this.classifyAnomalyType(trafficData, ensembleScore) : undefined

        // 获取贡献特征
        const contributingFeatures = await this.getContributingFeatures(trafficData)

        const inferenceTime = Date.now() - startTime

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
        }
    }

    // 批量推理
    async predictBatch(trafficDataList: TrafficData[]): Promise<BatchInferenceResult> {
        const results = await Promise.all(
            trafficDataList.map(data => this.predict(data))
        )

        const anomalyCount = results.filter(r => r.is_anomaly).length
        const avgTime = results.reduce((sum, r) => sum + r.inference_time_ms, 0) / results.length

        return {
            total: trafficDataList.length,
            anomaly_count: anomalyCount,
            results,
            average_inference_time_ms: avgTime
        }
    }

    // 获取 LightGBM 分数
    private async getLightGBMScore(data: TrafficData): Promise<number> {
        try {
            return await LightGBMService.predict(data)
        } catch (error) {
            console.error('LightGBM 推理失败:', error)
            return 0.5 // 失败时返回中性分数
        }
    }

    // 获取 Dense-CNN 分数
    private async getDenseCNNScore(data: TrafficData): Promise<number> {
        try {
            return await DenseCNNService.predict(data)
        } catch (error) {
            console.error('Dense-CNN 推理失败:', error)
            return 0.5
        }
    }

    // 获取 MSAFEN 分数
    private async getMSAFENScore(data: TrafficData): Promise<number> {
        try {
            return await MSAFENService.predict(data)
        } catch (error) {
            console.error('MSAFEN 推理失败:', error)
            return 0.5
        }
    }

    // 获取模型权重
    private async getModelWeights(): Promise<ModelWeights> {
        try {
            const ensembleModel = await ModelModel.findActiveByType('ensemble')
            if (ensembleModel?.config) {
                const config = ensembleModel.config as { weights?: ModelWeights }
                if (config.weights) {
                    return config.weights
                }
            }
        } catch (error) {
            console.error('获取模型权重失败:', error)
        }
        return this.defaultWeights
    }

    // 获取风险等级
    private getRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
        if (score < 0.3) return 'low'
        if (score < 0.5) return 'medium'
        if (score < 0.8) return 'high'
        return 'critical'
    }

    // 分类异常类型
    private classifyAnomalyType(data: TrafficData, score: number): string {
        // 基于特征的规则分类
        const { http_method, http_path, user_agent, response_time, request_size } = data

        // SQL 注入特征
        if (http_path && /('|--|;|union|select|insert|update|delete)/i.test(http_path)) {
            return 'SQL注入'
        }

        // XSS 攻击特征
        if (http_path && /(<script|javascript:|on\w+\s*=)/i.test(http_path)) {
            return 'XSS攻击'
        }

        // 暴力破解特征（高频率请求）
        const reqFreq = Number(data.request_frequency) || 0
        if (reqFreq > 100) {
            return '暴力破解'
        }

        // DDoS 特征
        if (request_size > 10000 && score > 0.8) {
            return 'DDoS攻击'
        }

        // 扫描探测
        if (!user_agent || user_agent.length < 10) {
            return '扫描探测'
        }

        // 默认异常类型
        return '异常流量'
    }

    // 获取贡献特征
    private async getContributingFeatures(data: TrafficData): Promise<Array<{
        name: string
        value: unknown
        contribution: number
    }>> {
        // 计算各特征的贡献度
        const features: Array<{ name: string; value: unknown; contribution: number }> = []

        // 请求频率
        if (data.request_frequency) {
            const freq = data.request_frequency as number
            features.push({
                name: 'request_frequency',
                value: freq,
                contribution: freq > 50 ? 0.3 : freq > 20 ? 0.15 : 0.05
            })
        }

        // User-Agent 熵值
        if (data.user_agent) {
            const entropy = this.calculateEntropy(data.user_agent)
            features.push({
                name: 'user_agent_entropy',
                value: entropy.toFixed(2),
                contribution: entropy < 3 ? 0.2 : 0.05
            })
        }

        // 响应时间
        if (data.response_time) {
            features.push({
                name: 'response_time',
                value: data.response_time,
                contribution: data.response_time > 5000 ? 0.15 : 0.03
            })
        }

        // HTTP 方法
        if (data.http_method) {
            const riskyMethods = ['DELETE', 'PUT', 'PATCH']
            features.push({
                name: 'http_method',
                value: data.http_method,
                contribution: riskyMethods.includes(data.http_method) ? 0.1 : 0.02
            })
        }

        // 请求大小
        features.push({
            name: 'request_size',
            value: data.request_size,
            contribution: data.request_size > 10000 ? 0.15 : 0.02
        })

        // 按贡献度排序
        features.sort((a, b) => b.contribution - a.contribution)

        return features.slice(0, 5) // 返回前5个最重要的特征
    }

    // 计算字符串熵值
    private calculateEntropy(str: string): number {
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

        return entropy
    }

    // 获取检测状态
    async getDetectionStatus(): Promise<{
        todayBlocked: number
        pendingReview: number
        modelLastUpdate: string
        modelVersion: string
    }> {
        // 获取活跃的集成模型或 LightGBM 模型
        let activeModel = await ModelModel.findActiveByType('ensemble')
        if (!activeModel) {
            activeModel = await ModelModel.findActiveByType('lightgbm')
        }

        // 计算模型更新时间差
        let lastUpdate = '未知'
        if (activeModel?.updated_at) {
            const diff = Date.now() - new Date(activeModel.updated_at).getTime()
            const hours = Math.floor(diff / (1000 * 60 * 60))
            if (hours < 1) {
                lastUpdate = '刚刚'
            } else if (hours < 24) {
                lastUpdate = `${hours}小时前`
            } else {
                lastUpdate = `${Math.floor(hours / 24)}天前`
            }
        }

        return {
            todayBlocked: 1247 + Math.floor(Math.random() * 100), // 模拟数据
            pendingReview: 23 + Math.floor(Math.random() * 10),
            modelLastUpdate: lastUpdate,
            modelVersion: activeModel?.version || 'v1.0.0'
        }
    }
}

export default new InferenceService()
