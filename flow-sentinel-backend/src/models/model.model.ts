import pool from '../config/db'
import { v4 as uuidv4 } from 'uuid'

// 模型类型
export type ModelType = 'lightgbm' | 'dense_cnn' | 'msafen' | 'ensemble'

// 模型状态
export type ModelStatus = 'active' | 'standby' | 'archived' | 'training'

// 模型接口
export interface Model {
    id: string
    name: string
    type: ModelType
    description?: string
    version: string
    status: ModelStatus
    file_path?: string
    config?: Record<string, unknown>
    accuracy: number
    precision_score: number
    recall_score: number
    f1_score: number
    training_samples: number
    features: number
    inference_time_ms: number
    created_at: Date
    updated_at: Date
}

// 模型版本接口
export interface ModelVersion {
    id: string
    model_id: string
    version: string
    accuracy?: number
    precision_score?: number
    recall_score?: number
    f1_score?: number
    training_samples?: number
    training_duration?: number
    file_path?: string
    changelog?: string
    created_at: Date
}

// 特征重要性接口
export interface FeatureImportance {
    id: string
    model_version_id: string
    feature_name: string
    importance: number
    importance_rank: number
    change_from_previous: number
    created_at: Date
}

// 创建模型参数
export interface ModelCreate {
    name: string
    type: ModelType
    description?: string
    version: string
    config?: Record<string, unknown>
}

// 更新模型参数
export interface ModelUpdate {
    name?: string
    description?: string
    version?: string
    status?: ModelStatus
    accuracy?: number
    precision_score?: number
    recall_score?: number
    f1_score?: number
    training_samples?: number
    features?: number
    inference_time_ms?: number
    config?: Record<string, unknown>
}

class ModelModel {
    // 获取所有模型
    async findAll(type?: ModelType, status?: ModelStatus): Promise<Model[]> {
        let query = 'SELECT * FROM models'
        const params: unknown[] = []
        const conditions: string[] = []

        if (type) {
            conditions.push('type = ?')
            params.push(type)
        }

        if (status) {
            conditions.push('status = ?')
            params.push(status)
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ')
        }

        query += ' ORDER BY updated_at DESC'

        const [rows] = await pool.execute(query, params)
        return (rows as Model[]).map(row => ({
            ...row,
            config: typeof row.config === 'string' ? JSON.parse(row.config) : row.config
        }))
    }

    // 通过ID获取模型
    async findById(id: string): Promise<Model | null> {
        const [rows] = await pool.execute('SELECT * FROM models WHERE id = ?', [id])
        const models = rows as Model[]
        if (models.length === 0) return null

        const model = models[0]
        return {
            ...model,
            config: typeof model.config === 'string' ? JSON.parse(model.config) : model.config
        }
    }

    // 获取活跃模型（按类型）
    async findActiveByType(type: ModelType): Promise<Model | null> {
        const [rows] = await pool.execute(
            'SELECT * FROM models WHERE type = ? AND status = ? LIMIT 1',
            [type, 'active']
        )
        const models = rows as Model[]
        if (models.length === 0) return null

        const model = models[0]
        return {
            ...model,
            config: typeof model.config === 'string' ? JSON.parse(model.config) : model.config
        }
    }

    // 创建模型
    async create(data: ModelCreate): Promise<string> {
        const id = uuidv4()
        const query = `
      INSERT INTO models (id, name, type, description, version, status, config)
      VALUES (?, ?, ?, ?, ?, 'standby', ?)
    `
        await pool.execute(query, [
            id,
            data.name,
            data.type,
            data.description || null,
            data.version,
            data.config ? JSON.stringify(data.config) : null
        ])
        return id
    }

    // 更新模型
    async update(id: string, data: ModelUpdate): Promise<boolean> {
        const fields: string[] = []
        const params: unknown[] = []

        if (data.name !== undefined) {
            fields.push('name = ?')
            params.push(data.name)
        }
        if (data.description !== undefined) {
            fields.push('description = ?')
            params.push(data.description)
        }
        if (data.version !== undefined) {
            fields.push('version = ?')
            params.push(data.version)
        }
        if (data.status !== undefined) {
            fields.push('status = ?')
            params.push(data.status)
        }
        if (data.accuracy !== undefined) {
            fields.push('accuracy = ?')
            params.push(data.accuracy)
        }
        if (data.precision_score !== undefined) {
            fields.push('precision_score = ?')
            params.push(data.precision_score)
        }
        if (data.recall_score !== undefined) {
            fields.push('recall_score = ?')
            params.push(data.recall_score)
        }
        if (data.f1_score !== undefined) {
            fields.push('f1_score = ?')
            params.push(data.f1_score)
        }
        if (data.training_samples !== undefined) {
            fields.push('training_samples = ?')
            params.push(data.training_samples)
        }
        if (data.features !== undefined) {
            fields.push('features = ?')
            params.push(data.features)
        }
        if (data.inference_time_ms !== undefined) {
            fields.push('inference_time_ms = ?')
            params.push(data.inference_time_ms)
        }
        if (data.config !== undefined) {
            fields.push('config = ?')
            params.push(JSON.stringify(data.config))
        }

        if (fields.length === 0) return false

        params.push(id)
        const query = `UPDATE models SET ${fields.join(', ')} WHERE id = ?`
        const [result] = await pool.execute(query, params)
        return (result as { affectedRows: number }).affectedRows > 0
    }

    // 更新模型状态
    async updateStatus(id: string, status: ModelStatus): Promise<boolean> {
        // 如果激活模型，先将同类型的其他模型设为standby
        if (status === 'active') {
            const model = await this.findById(id)
            if (model) {
                await pool.execute(
                    'UPDATE models SET status = ? WHERE type = ? AND status = ?',
                    ['standby', model.type, 'active']
                )
            }
        }

        const [result] = await pool.execute(
            'UPDATE models SET status = ? WHERE id = ?',
            [status, id]
        )
        return (result as { affectedRows: number }).affectedRows > 0
    }

    // 删除模型
    async delete(id: string): Promise<boolean> {
        const [result] = await pool.execute('DELETE FROM models WHERE id = ?', [id])
        return (result as { affectedRows: number }).affectedRows > 0
    }

    // 获取模型版本列表
    async getVersions(modelId: string): Promise<ModelVersion[]> {
        const [rows] = await pool.execute(
            'SELECT * FROM model_versions WHERE model_id = ? ORDER BY created_at DESC',
            [modelId]
        )
        return rows as ModelVersion[]
    }

    // 创建模型版本
    async createVersion(modelId: string, data: Partial<ModelVersion>): Promise<string> {
        const id = uuidv4()
        const query = `
      INSERT INTO model_versions 
      (id, model_id, version, accuracy, precision_score, recall_score, f1_score, training_samples, training_duration, file_path, changelog)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
        await pool.execute(query, [
            id,
            modelId,
            data.version,
            data.accuracy || null,
            data.precision_score || null,
            data.recall_score || null,
            data.f1_score || null,
            data.training_samples || null,
            data.training_duration || null,
            data.file_path || null,
            data.changelog || null
        ])
        return id
    }

    // 获取特征重要性
    async getFeatureImportance(modelVersionId: string): Promise<FeatureImportance[]> {
        const [rows] = await pool.execute(
            'SELECT * FROM feature_importance WHERE model_version_id = ? ORDER BY importance_rank ASC',
            [modelVersionId]
        )
        return rows as FeatureImportance[]
    }

    // 获取模型最新版本的特征重要性
    async getLatestFeatureImportance(modelId: string): Promise<FeatureImportance[]> {
        const versions = await this.getVersions(modelId)
        if (versions.length === 0) return []

        return this.getFeatureImportance(versions[0].id)
    }

    // 创建特征重要性记录
    async createFeatureImportance(modelVersionId: string, features: Array<{
        feature_name: string
        importance: number
        importance_rank: number
        change_from_previous?: number
    }>): Promise<void> {
        const query = `
      INSERT INTO feature_importance 
      (id, model_version_id, feature_name, importance, importance_rank, change_from_previous)
      VALUES (?, ?, ?, ?, ?, ?)
    `

        for (const feature of features) {
            await pool.execute(query, [
                uuidv4(),
                modelVersionId,
                feature.feature_name,
                feature.importance,
                feature.importance_rank,
                feature.change_from_previous || 0
            ])
        }
    }
}

export default new ModelModel()
