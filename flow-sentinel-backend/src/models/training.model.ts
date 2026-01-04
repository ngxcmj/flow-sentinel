import pool from '../config/db'
import { v4 as uuidv4 } from 'uuid'

// 训练任务状态
export type TrainingJobStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'

// 训练任务接口
export interface TrainingJob {
    id: string
    model_id: string
    status: TrainingJobStatus
    config?: Record<string, unknown>
    progress: number
    current_epoch: number
    total_epochs: number
    current_loss?: number
    best_accuracy?: number
    started_at?: Date
    completed_at?: Date
    error_message?: string
    created_by?: string
    created_at: Date
}

// 训练配置接口
export interface TrainingConfig {
    epochs?: number
    batch_size?: number
    learning_rate?: number
    validation_split?: number
    early_stopping?: boolean
    early_stopping_patience?: number
    optimizer?: string
    loss_function?: string
    [key: string]: unknown
}

// 创建训练任务参数
export interface TrainingJobCreate {
    model_id: string
    config?: TrainingConfig
    total_epochs?: number
    created_by?: string
}

// 更新训练任务参数
export interface TrainingJobUpdate {
    status?: TrainingJobStatus
    progress?: number
    current_epoch?: number
    current_loss?: number
    best_accuracy?: number
    error_message?: string
}

class TrainingModel {
    // 创建训练任务
    async create(data: TrainingJobCreate): Promise<string> {
        const id = uuidv4()
        const query = `
      INSERT INTO training_jobs 
      (id, model_id, status, config, total_epochs, created_by)
      VALUES (?, ?, 'pending', ?, ?, ?)
    `
        await pool.execute(query, [
            id,
            data.model_id,
            data.config ? JSON.stringify(data.config) : null,
            data.total_epochs || 100,
            data.created_by || null
        ])
        return id
    }

    // 通过ID获取训练任务
    async findById(id: string): Promise<TrainingJob | null> {
        const [rows] = await pool.execute('SELECT * FROM training_jobs WHERE id = ?', [id])
        const jobs = rows as TrainingJob[]
        if (jobs.length === 0) return null

        const job = jobs[0]
        return {
            ...job,
            config: typeof job.config === 'string' ? JSON.parse(job.config) : job.config
        }
    }

    // 获取模型的训练任务列表
    async findByModelId(modelId: string): Promise<TrainingJob[]> {
        const [rows] = await pool.execute(
            'SELECT * FROM training_jobs WHERE model_id = ? ORDER BY created_at DESC',
            [modelId]
        )
        return (rows as TrainingJob[]).map(job => ({
            ...job,
            config: typeof job.config === 'string' ? JSON.parse(job.config) : job.config
        }))
    }

    // 获取所有训练任务（分页）
    async findAll(page: number = 0, size: number = 10, status?: TrainingJobStatus): Promise<{
        jobs: TrainingJob[]
        total: number
    }> {
        let query = 'SELECT * FROM training_jobs'
        let countQuery = 'SELECT COUNT(*) as total FROM training_jobs'
        const params: unknown[] = []
        const countParams: unknown[] = []

        if (status) {
            query += ' WHERE status = ?'
            countQuery += ' WHERE status = ?'
            params.push(status)
            countParams.push(status)
        }

        query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
        params.push(size, page * size)

        const [rows] = await pool.execute(query, params)
        const [countRows] = await pool.execute(countQuery, countParams)

        return {
            jobs: (rows as TrainingJob[]).map(job => ({
                ...job,
                config: typeof job.config === 'string' ? JSON.parse(job.config) : job.config
            })),
            total: (countRows as Array<{ total: number }>)[0].total
        }
    }

    // 获取正在运行的任务
    async findRunning(): Promise<TrainingJob[]> {
        const [rows] = await pool.execute(
            'SELECT * FROM training_jobs WHERE status = ? ORDER BY started_at ASC',
            ['running']
        )
        return (rows as TrainingJob[]).map(job => ({
            ...job,
            config: typeof job.config === 'string' ? JSON.parse(job.config) : job.config
        }))
    }

    // 更新训练任务
    async update(id: string, data: TrainingJobUpdate): Promise<boolean> {
        const fields: string[] = []
        const params: unknown[] = []

        if (data.status !== undefined) {
            fields.push('status = ?')
            params.push(data.status)

            // 根据状态自动更新时间戳
            if (data.status === 'running') {
                fields.push('started_at = CURRENT_TIMESTAMP')
            } else if (data.status === 'completed' || data.status === 'failed' || data.status === 'cancelled') {
                fields.push('completed_at = CURRENT_TIMESTAMP')
            }
        }
        if (data.progress !== undefined) {
            fields.push('progress = ?')
            params.push(data.progress)
        }
        if (data.current_epoch !== undefined) {
            fields.push('current_epoch = ?')
            params.push(data.current_epoch)
        }
        if (data.current_loss !== undefined) {
            fields.push('current_loss = ?')
            params.push(data.current_loss)
        }
        if (data.best_accuracy !== undefined) {
            fields.push('best_accuracy = ?')
            params.push(data.best_accuracy)
        }
        if (data.error_message !== undefined) {
            fields.push('error_message = ?')
            params.push(data.error_message)
        }

        if (fields.length === 0) return false

        params.push(id)
        const query = `UPDATE training_jobs SET ${fields.join(', ')} WHERE id = ?`
        const [result] = await pool.execute(query, params)
        return (result as { affectedRows: number }).affectedRows > 0
    }

    // 开始训练任务
    async start(id: string): Promise<boolean> {
        return this.update(id, { status: 'running' })
    }

    // 完成训练任务
    async complete(id: string, accuracy: number): Promise<boolean> {
        return this.update(id, {
            status: 'completed',
            progress: 100,
            best_accuracy: accuracy
        })
    }

    // 训练任务失败
    async fail(id: string, errorMessage: string): Promise<boolean> {
        return this.update(id, {
            status: 'failed',
            error_message: errorMessage
        })
    }

    // 取消训练任务
    async cancel(id: string): Promise<boolean> {
        const job = await this.findById(id)
        if (!job) return false

        // 只能取消待处理或运行中的任务
        if (job.status !== 'pending' && job.status !== 'running') {
            return false
        }

        return this.update(id, { status: 'cancelled' })
    }

    // 更新训练进度
    async updateProgress(id: string, progress: number, currentEpoch: number, currentLoss?: number): Promise<boolean> {
        return this.update(id, {
            progress,
            current_epoch: currentEpoch,
            current_loss: currentLoss
        })
    }

    // 删除训练任务
    async delete(id: string): Promise<boolean> {
        const [result] = await pool.execute('DELETE FROM training_jobs WHERE id = ?', [id])
        return (result as { affectedRows: number }).affectedRows > 0
    }
}

export default new TrainingModel()
