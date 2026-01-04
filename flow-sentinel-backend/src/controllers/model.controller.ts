import { Request, Response } from 'express'
import ModelService from '../services/model.service'
import { ModelType, ModelStatus } from '../models/model.model'

// 获取模型列表
export const getModels = async (req: Request, res: Response) => {
    try {
        const type = req.query.type as ModelType | undefined
        const status = req.query.status as ModelStatus | undefined

        const models = await ModelService.getModels(type, status)

        return res.status(200).json(models.map(model => ({
            id: model.id,
            name: model.name,
            type: model.type,
            description: model.description,
            version: model.version,
            status: model.status,
            accuracy: Number(model.accuracy),
            precision: Number(model.precision_score),
            recall: Number(model.recall_score),
            f1Score: Number(model.f1_score),
            trainingSamples: model.training_samples,
            features: model.features,
            inferenceTimeMs: Number(model.inference_time_ms),
            createdAt: model.created_at,
            updatedAt: model.updated_at
        })))
    } catch (error) {
        console.error('获取模型列表错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}

// 获取模型详情
export const getModelById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params
        const includeVersions = req.query.versions !== 'false'
        const includeFeatures = req.query.features !== 'false'

        const model = await ModelService.getModelById(id, includeVersions, includeFeatures)

        if (!model) {
            return res.status(404).json({ message: '模型不存在' })
        }

        return res.status(200).json({
            id: model.id,
            name: model.name,
            type: model.type,
            description: model.description,
            version: model.version,
            status: model.status,
            filePath: model.file_path,
            config: model.config,
            accuracy: Number(model.accuracy),
            precision: Number(model.precision_score),
            recall: Number(model.recall_score),
            f1Score: Number(model.f1_score),
            trainingSamples: model.training_samples,
            features: model.features,
            inferenceTimeMs: Number(model.inference_time_ms),
            createdAt: model.created_at,
            updatedAt: model.updated_at,
            versions: model.versions?.map(v => ({
                id: v.id,
                version: v.version,
                accuracy: v.accuracy ? Number(v.accuracy) : null,
                precision: v.precision_score ? Number(v.precision_score) : null,
                recall: v.recall_score ? Number(v.recall_score) : null,
                f1Score: v.f1_score ? Number(v.f1_score) : null,
                trainingSamples: v.training_samples,
                trainingDuration: v.training_duration,
                changelog: v.changelog,
                createdAt: v.created_at
            })),
            featureImportance: model.feature_importance?.map(f => ({
                name: f.feature_name,
                importance: Number(f.importance),
                rank: f.importance_rank,
                change: Number(f.change_from_previous)
            }))
        })
    } catch (error) {
        console.error('获取模型详情错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}

// 获取模型版本历史
export const getModelVersions = async (req: Request, res: Response) => {
    try {
        const { id } = req.params

        const versions = await ModelService.getModelVersions(id)

        return res.status(200).json(versions.map(v => ({
            id: v.id,
            version: v.version,
            accuracy: v.accuracy ? Number(v.accuracy) : null,
            precision: v.precision_score ? Number(v.precision_score) : null,
            recall: v.recall_score ? Number(v.recall_score) : null,
            f1Score: v.f1_score ? Number(v.f1_score) : null,
            trainingSamples: v.training_samples,
            trainingDuration: v.training_duration,
            changelog: v.changelog,
            createdAt: v.created_at
        })))
    } catch (error) {
        console.error('获取模型版本错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}

// 获取特征重要性
export const getFeatureImportance = async (req: Request, res: Response) => {
    try {
        const { id } = req.params

        const features = await ModelService.getFeatureImportance(id)

        return res.status(200).json(features.map(f => ({
            name: f.feature_name,
            importance: Number(f.importance),
            rank: f.importance_rank,
            change: Number(f.change_from_previous)
        })))
    } catch (error) {
        console.error('获取特征重要性错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}

// 激活模型
export const activateModel = async (req: Request, res: Response) => {
    try {
        const { id } = req.params

        const result = await ModelService.activateModel(id)

        if (!result) {
            return res.status(404).json({ message: '模型不存在' })
        }

        return res.status(200).json({ message: '模型已激活' })
    } catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({ message: error.message })
        }
        console.error('激活模型错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}

// 停用模型
export const deactivateModel = async (req: Request, res: Response) => {
    try {
        const { id } = req.params

        const result = await ModelService.deactivateModel(id)

        if (!result) {
            return res.status(404).json({ message: '模型不存在' })
        }

        return res.status(200).json({ message: '模型已停用' })
    } catch (error) {
        console.error('停用模型错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}

// 删除模型
export const deleteModel = async (req: Request, res: Response) => {
    try {
        const { id } = req.params

        const result = await ModelService.deleteModel(id)

        if (!result) {
            return res.status(404).json({ message: '模型不存在' })
        }

        return res.status(200).json({ message: '模型已删除' })
    } catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({ message: error.message })
        }
        console.error('删除模型错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}

// 获取模型性能指标
export const getModelPerformance = async (req: Request, res: Response) => {
    try {
        const modelId = req.query.modelId as string | undefined

        const performance = await ModelService.getModelPerformance(modelId)

        return res.status(200).json(performance)
    } catch (error) {
        console.error('获取模型性能错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}
