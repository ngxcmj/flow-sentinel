import { Request, Response } from 'express'
import TrainingService from '../services/training.service'

interface AuthRequest extends Request {
    user?: {
        userId: string
        username: string
        role: string
    }
}

// 创建训练任务
export const createTrainingJob = async (req: AuthRequest, res: Response) => {
    try {
        const { id: modelId } = req.params
        const config = req.body
        const createdBy = req.user?.userId

        const jobId = await TrainingService.createTrainingJob(modelId, config, createdBy)

        return res.status(201).json({
            message: '训练任务已创建',
            jobId,
            status: 'pending'
        })
    } catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({ message: error.message })
        }
        console.error('创建训练任务错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}

// 获取训练任务列表
export const getTrainingJobs = async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 0
        const size = parseInt(req.query.size as string) || 10
        const status = req.query.status as string | undefined

        const result = await TrainingService.getTrainingJobs(page, size, status)

        return res.status(200).json({
            content: result.jobs.map(job => ({
                id: job.id,
                modelId: job.model_id,
                modelName: job.model_name,
                modelType: job.model_type,
                status: job.status,
                progress: job.progress,
                currentEpoch: job.current_epoch,
                totalEpochs: job.total_epochs,
                currentLoss: job.current_loss ? Number(job.current_loss) : null,
                bestAccuracy: job.best_accuracy ? Number(job.best_accuracy) : null,
                startedAt: job.started_at,
                completedAt: job.completed_at,
                errorMessage: job.error_message,
                createdAt: job.created_at
            })),
            total: result.total,
            page,
            size
        })
    } catch (error) {
        console.error('获取训练任务列表错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}

// 获取训练任务详情
export const getTrainingJob = async (req: Request, res: Response) => {
    try {
        const { jobId } = req.params

        const job = await TrainingService.getTrainingJob(jobId)

        if (!job) {
            return res.status(404).json({ message: '训练任务不存在' })
        }

        return res.status(200).json({
            id: job.id,
            modelId: job.model_id,
            modelName: job.model_name,
            modelType: job.model_type,
            status: job.status,
            config: job.config,
            progress: job.progress,
            currentEpoch: job.current_epoch,
            totalEpochs: job.total_epochs,
            currentLoss: job.current_loss ? Number(job.current_loss) : null,
            bestAccuracy: job.best_accuracy ? Number(job.best_accuracy) : null,
            startedAt: job.started_at,
            completedAt: job.completed_at,
            errorMessage: job.error_message,
            createdBy: job.created_by,
            createdAt: job.created_at
        })
    } catch (error) {
        console.error('获取训练任务详情错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}

// 获取训练进度
export const getTrainingProgress = async (req: Request, res: Response) => {
    try {
        const { jobId } = req.params

        const progress = await TrainingService.getTrainingProgress(jobId)

        if (!progress) {
            return res.status(404).json({ message: '训练任务不存在' })
        }

        return res.status(200).json(progress)
    } catch (error) {
        console.error('获取训练进度错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}

// 取消训练任务
export const cancelTrainingJob = async (req: Request, res: Response) => {
    try {
        const { jobId } = req.params

        const result = await TrainingService.cancelTrainingJob(jobId)

        if (!result) {
            return res.status(400).json({ message: '无法取消该训练任务' })
        }

        return res.status(200).json({ message: '训练任务已取消' })
    } catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({ message: error.message })
        }
        console.error('取消训练任务错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}

// 获取模型的训练历史
export const getModelTrainingHistory = async (req: Request, res: Response) => {
    try {
        const { id: modelId } = req.params

        const jobs = await TrainingService.getTrainingJobsByModel(modelId)

        return res.status(200).json(jobs.map(job => ({
            id: job.id,
            status: job.status,
            progress: job.progress,
            currentEpoch: job.current_epoch,
            totalEpochs: job.total_epochs,
            bestAccuracy: job.best_accuracy ? Number(job.best_accuracy) : null,
            startedAt: job.started_at,
            completedAt: job.completed_at,
            createdAt: job.created_at
        })))
    } catch (error) {
        console.error('获取模型训练历史错误:', error)
        return res.status(500).json({ message: '服务器错误' })
    }
}
