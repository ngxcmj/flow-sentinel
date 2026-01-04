import express from 'express'
import { authenticate, checkRole } from '../middlewares/auth.middleware'
import * as modelController from '../controllers/model.controller'
import * as trainingController from '../controllers/training.controller'

const router = express.Router()

/**
 * @swagger
 * tags:
 *   name: 模型管理
 *   description: AI模型管理API
 */

/**
 * @swagger
 * /api/models:
 *   get:
 *     summary: 获取模型列表
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [lightgbm, dense_cnn, msafen, ensemble]
 *         description: 模型类型筛选
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, standby, archived, training]
 *         description: 模型状态筛选
 *     responses:
 *       200:
 *         description: 成功获取模型列表
 *       401:
 *         description: 未认证
 *       500:
 *         description: 服务器错误
 */
router.get('/', authenticate, modelController.getModels)

/**
 * @swagger
 * /api/models/performance:
 *   get:
 *     summary: 获取模型性能指标
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: modelId
 *         schema:
 *           type: string
 *         description: 指定模型ID（可选）
 *     responses:
 *       200:
 *         description: 成功获取性能指标
 *       401:
 *         description: 未认证
 *       500:
 *         description: 服务器错误
 */
router.get('/performance', authenticate, modelController.getModelPerformance)

/**
 * @swagger
 * /api/models/training/jobs:
 *   get:
 *     summary: 获取训练任务列表
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 0
 *       - in: query
 *         name: size
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, running, completed, failed, cancelled]
 *     responses:
 *       200:
 *         description: 成功获取训练任务列表
 *       401:
 *         description: 未认证
 */
router.get('/training/jobs', authenticate, trainingController.getTrainingJobs)

/**
 * @swagger
 * /api/models/training/jobs/{jobId}:
 *   get:
 *     summary: 获取训练任务详情
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: 成功获取训练任务详情
 *       404:
 *         description: 训练任务不存在
 */
router.get('/training/jobs/:jobId', authenticate, trainingController.getTrainingJob)

/**
 * @swagger
 * /api/models/training/jobs/{jobId}/progress:
 *   get:
 *     summary: 获取训练进度
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 */
router.get('/training/jobs/:jobId/progress', authenticate, trainingController.getTrainingProgress)

/**
 * @swagger
 * /api/models/training/jobs/{jobId}/cancel:
 *   post:
 *     summary: 取消训练任务
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 */
router.post('/training/jobs/:jobId/cancel', authenticate, checkRole(['admin']), trainingController.cancelTrainingJob)

/**
 * @swagger
 * /api/models/{id}:
 *   get:
 *     summary: 获取模型详情
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: versions
 *         schema:
 *           type: boolean
 *           default: true
 *         description: 是否包含版本历史
 *       - in: query
 *         name: features
 *         schema:
 *           type: boolean
 *           default: true
 *         description: 是否包含特征重要性
 *     responses:
 *       200:
 *         description: 成功获取模型详情
 *       404:
 *         description: 模型不存在
 */
router.get('/:id', authenticate, modelController.getModelById)

/**
 * @swagger
 * /api/models/{id}/versions:
 *   get:
 *     summary: 获取模型版本历史
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id/versions', authenticate, modelController.getModelVersions)

/**
 * @swagger
 * /api/models/{id}/features:
 *   get:
 *     summary: 获取特征重要性
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id/features', authenticate, modelController.getFeatureImportance)

/**
 * @swagger
 * /api/models/{id}/training-history:
 *   get:
 *     summary: 获取模型训练历史
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id/training-history', authenticate, trainingController.getModelTrainingHistory)

/**
 * @swagger
 * /api/models/{id}/activate:
 *   post:
 *     summary: 激活模型
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 *     description: 激活指定模型，同类型的其他活跃模型将自动设为待机状态
 */
router.post('/:id/activate', authenticate, checkRole(['admin']), modelController.activateModel)

/**
 * @swagger
 * /api/models/{id}/deactivate:
 *   post:
 *     summary: 停用模型
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 */
router.post('/:id/deactivate', authenticate, checkRole(['admin']), modelController.deactivateModel)

/**
 * @swagger
 * /api/models/{id}/train:
 *   post:
 *     summary: 创建训练任务
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               epochs:
 *                 type: integer
 *                 default: 100
 *               batch_size:
 *                 type: integer
 *                 default: 32
 *               learning_rate:
 *                 type: number
 *                 default: 0.001
 *     responses:
 *       201:
 *         description: 训练任务已创建
 *       400:
 *         description: 请求参数错误或模型正在训练中
 */
router.post('/:id/train', authenticate, checkRole(['admin']), trainingController.createTrainingJob)

/**
 * @swagger
 * /api/models/{id}:
 *   delete:
 *     summary: 删除模型
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 *     description: 删除指定模型（不能删除活跃或训练中的模型）
 */
router.delete('/:id', authenticate, checkRole(['admin']), modelController.deleteModel)

export default router