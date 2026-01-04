"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const modelController = __importStar(require("../controllers/model.controller"));
const trainingController = __importStar(require("../controllers/training.controller"));
const router = express_1.default.Router();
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
router.get('/', auth_middleware_1.authenticate, modelController.getModels);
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
router.get('/performance', auth_middleware_1.authenticate, modelController.getModelPerformance);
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
router.get('/training/jobs', auth_middleware_1.authenticate, trainingController.getTrainingJobs);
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
router.get('/training/jobs/:jobId', auth_middleware_1.authenticate, trainingController.getTrainingJob);
/**
 * @swagger
 * /api/models/training/jobs/{jobId}/progress:
 *   get:
 *     summary: 获取训练进度
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 */
router.get('/training/jobs/:jobId/progress', auth_middleware_1.authenticate, trainingController.getTrainingProgress);
/**
 * @swagger
 * /api/models/training/jobs/{jobId}/cancel:
 *   post:
 *     summary: 取消训练任务
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 */
router.post('/training/jobs/:jobId/cancel', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), trainingController.cancelTrainingJob);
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
router.get('/:id', auth_middleware_1.authenticate, modelController.getModelById);
/**
 * @swagger
 * /api/models/{id}/versions:
 *   get:
 *     summary: 获取模型版本历史
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id/versions', auth_middleware_1.authenticate, modelController.getModelVersions);
/**
 * @swagger
 * /api/models/{id}/features:
 *   get:
 *     summary: 获取特征重要性
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id/features', auth_middleware_1.authenticate, modelController.getFeatureImportance);
/**
 * @swagger
 * /api/models/{id}/training-history:
 *   get:
 *     summary: 获取模型训练历史
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id/training-history', auth_middleware_1.authenticate, trainingController.getModelTrainingHistory);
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
router.post('/:id/activate', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), modelController.activateModel);
/**
 * @swagger
 * /api/models/{id}/deactivate:
 *   post:
 *     summary: 停用模型
 *     tags: [模型管理]
 *     security:
 *       - bearerAuth: []
 */
router.post('/:id/deactivate', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), modelController.deactivateModel);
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
router.post('/:id/train', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), trainingController.createTrainingJob);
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
router.delete('/:id', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), modelController.deleteModel);
exports.default = router;
