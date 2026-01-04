import ModelModel, { Model, ModelType, ModelStatus, ModelCreate, ModelUpdate, FeatureImportance } from '../models/model.model'

// 模型详情响应
export interface ModelDetail extends Model {
    versions?: Array<{
        id: string
        version: string
        accuracy?: number
        precision_score?: number
        recall_score?: number
        f1_score?: number
        training_samples?: number
        training_duration?: number
        changelog?: string
        created_at: Date
    }>
    feature_importance?: FeatureImportance[]
}

// 模型列表响应
export interface ModelListResponse {
    models: Model[]
    total: number
}

// 模型性能指标
export interface ModelPerformanceMetrics {
    accuracy: number
    precision: number
    recall: number
    f1Score: number
}

class ModelService {
    // 获取所有模型
    async getModels(type?: ModelType, status?: ModelStatus): Promise<Model[]> {
        return ModelModel.findAll(type, status)
    }

    // 获取模型详情（包含版本和特征重要性）
    async getModelById(id: string, includeVersions: boolean = true, includeFeatures: boolean = true): Promise<ModelDetail | null> {
        const model = await ModelModel.findById(id)
        if (!model) return null

        const detail: ModelDetail = { ...model }

        if (includeVersions) {
            detail.versions = await ModelModel.getVersions(id)
        }

        if (includeFeatures) {
            detail.feature_importance = await ModelModel.getLatestFeatureImportance(id)
        }

        return detail
    }

    // 获取活跃模型（按类型）
    async getActiveModel(type: ModelType): Promise<Model | null> {
        return ModelModel.findActiveByType(type)
    }

    // 获取所有活跃模型
    async getAllActiveModels(): Promise<Model[]> {
        return ModelModel.findAll(undefined, 'active')
    }

    // 创建模型
    async createModel(data: ModelCreate): Promise<string> {
        return ModelModel.create(data)
    }

    // 更新模型
    async updateModel(id: string, data: ModelUpdate): Promise<boolean> {
        return ModelModel.update(id, data)
    }

    // 激活模型
    async activateModel(id: string): Promise<boolean> {
        const model = await ModelModel.findById(id)
        if (!model) return false

        // 不能激活正在训练的模型
        if (model.status === 'training') {
            throw new Error('无法激活正在训练中的模型')
        }

        return ModelModel.updateStatus(id, 'active')
    }

    // 停用模型
    async deactivateModel(id: string): Promise<boolean> {
        return ModelModel.updateStatus(id, 'standby')
    }

    // 归档模型
    async archiveModel(id: string): Promise<boolean> {
        return ModelModel.updateStatus(id, 'archived')
    }

    // 删除模型
    async deleteModel(id: string): Promise<boolean> {
        const model = await ModelModel.findById(id)
        if (!model) return false

        // 不能删除活跃模型
        if (model.status === 'active') {
            throw new Error('无法删除活跃模型，请先停用')
        }

        // 不能删除正在训练的模型
        if (model.status === 'training') {
            throw new Error('无法删除正在训练中的模型')
        }

        return ModelModel.delete(id)
    }

    // 获取模型版本历史
    async getModelVersions(modelId: string): Promise<Array<{
        id: string
        version: string
        accuracy?: number
        precision_score?: number
        recall_score?: number
        f1_score?: number
        training_samples?: number
        training_duration?: number
        changelog?: string
        created_at: Date
    }>> {
        return ModelModel.getVersions(modelId)
    }

    // 获取特征重要性
    async getFeatureImportance(modelId: string): Promise<FeatureImportance[]> {
        return ModelModel.getLatestFeatureImportance(modelId)
    }

    // 获取模型性能指标
    async getModelPerformance(modelId?: string): Promise<ModelPerformanceMetrics> {
        // 如果指定了模型ID，返回该模型的性能
        if (modelId) {
            const model = await ModelModel.findById(modelId)
            if (model) {
                return {
                    accuracy: Number(model.accuracy),
                    precision: Number(model.precision_score),
                    recall: Number(model.recall_score),
                    f1Score: Number(model.f1_score)
                }
            }
        }

        // 否则返回集成模型或最佳活跃模型的性能
        const ensembleModel = await ModelModel.findActiveByType('ensemble')
        if (ensembleModel) {
            return {
                accuracy: Number(ensembleModel.accuracy),
                precision: Number(ensembleModel.precision_score),
                recall: Number(ensembleModel.recall_score),
                f1Score: Number(ensembleModel.f1_score)
            }
        }

        // 获取所有活跃模型，计算平均值
        const activeModels = await this.getAllActiveModels()
        if (activeModels.length === 0) {
            return { accuracy: 0, precision: 0, recall: 0, f1Score: 0 }
        }

        const sum = activeModels.reduce((acc, model) => ({
            accuracy: acc.accuracy + Number(model.accuracy),
            precision: acc.precision + Number(model.precision_score),
            recall: acc.recall + Number(model.recall_score),
            f1Score: acc.f1Score + Number(model.f1_score)
        }), { accuracy: 0, precision: 0, recall: 0, f1Score: 0 })

        return {
            accuracy: sum.accuracy / activeModels.length,
            precision: sum.precision / activeModels.length,
            recall: sum.recall / activeModels.length,
            f1Score: sum.f1Score / activeModels.length
        }
    }

    // 更新模型训练后的性能指标
    async updateModelMetrics(id: string, metrics: {
        accuracy: number
        precision_score: number
        recall_score: number
        f1_score: number
        training_samples?: number
    }): Promise<boolean> {
        return ModelModel.update(id, metrics)
    }

    // 创建新版本
    async createModelVersion(modelId: string, data: {
        version: string
        accuracy?: number
        precision_score?: number
        recall_score?: number
        f1_score?: number
        training_samples?: number
        training_duration?: number
        changelog?: string
    }): Promise<string> {
        return ModelModel.createVersion(modelId, data)
    }

    // 保存特征重要性
    async saveFeatureImportance(modelVersionId: string, features: Array<{
        feature_name: string
        importance: number
        importance_rank: number
        change_from_previous?: number
    }>): Promise<void> {
        return ModelModel.createFeatureImportance(modelVersionId, features)
    }
}

export default new ModelService()
