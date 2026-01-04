import express from 'express';
import { 
  getAnomalies, 
  getAnomalyDetail, 
  handleAnomaly, 
  getStatistics, 
  getHourlyDetections, 
  getAnomalyTypes,
  getModelPerformance,
  getDetectionStatus
} from '../controllers/anomaly.controller';
import { authenticate, checkRole } from '../middlewares/auth.middleware';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: 异常检测
 *   description: 流量异常检测API
 */

/**
 * @swagger
 * /api/anomaly/statistics:
 *   get:
 *     summary: 获取异常检测统计数据
 *     tags: [异常检测]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeRange
 *         schema:
 *           type: string
 *           enum: [day, week, month, all]
 *         description: 时间范围
 *     responses:
 *       200:
 *         description: 成功获取统计数据
 *       401:
 *         description: 未认证
 *       500:
 *         description: 服务器错误
 */
router.get('/statistics', authenticate, getStatistics);

/**
 * @swagger
 * /api/anomaly/hourly:
 *   get:
 *     summary: 获取24小时检测数据
 *     tags: [异常检测]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 成功获取小时检测数据
 *       401:
 *         description: 未认证
 *       500:
 *         description: 服务器错误
 */
router.get('/hourly', authenticate, getHourlyDetections);

/**
 * @swagger
 * /api/anomaly/types:
 *   get:
 *     summary: 获取异常类型分布
 *     tags: [异常检测]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 成功获取异常类型分布
 *       401:
 *         description: 未认证
 *       500:
 *         description: 服务器错误
 */
router.get('/types', authenticate, getAnomalyTypes);

/**
 * @swagger
 * /api/anomaly/model-performance:
 *   get:
 *     summary: 获取模型性能指标
 *     tags: [异常检测]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 成功获取模型性能指标
 *       401:
 *         description: 未认证
 *       500:
 *         description: 服务器错误
 */
router.get('/model-performance', authenticate, getModelPerformance);

/**
 * @swagger
 * /api/anomaly/status:
 *   get:
 *     summary: 获取检测状态
 *     tags: [异常检测]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 成功获取检测状态
 *       401:
 *         description: 未认证
 *       500:
 *         description: 服务器错误
 */
router.get('/status', authenticate, getDetectionStatus);

/**
 * @swagger
 * /api/anomaly:
 *   get:
 *     summary: 获取异常列表
 *     tags: [异常检测]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 0
 *         description: 页码（从0开始）
 *       - in: query
 *         name: size
 *         schema:
 *           type: integer
 *           default: 10
 *         description: 每页大小
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, handled, ignored]
 *         description: 状态过滤
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *         description: 类型过滤
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: 开始日期
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: 结束日期
 *     responses:
 *       200:
 *         description: 成功获取异常列表
 *       401:
 *         description: 未认证
 *       500:
 *         description: 服务器错误
 */
router.get('/', authenticate, getAnomalies);

/**
 * @swagger
 * /api/anomaly/{id}:
 *   get:
 *     summary: 获取异常详情
 *     tags: [异常检测]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 异常ID
 *     responses:
 *       200:
 *         description: 成功获取异常详情
 *       401:
 *         description: 未认证
 *       404:
 *         description: 异常记录不存在
 *       500:
 *         description: 服务器错误
 */
router.get('/:id', authenticate, getAnomalyDetail);

/**
 * @swagger
 * /api/anomaly/{id}/{action}:
 *   put:
 *     summary: 处理异常
 *     tags: [异常检测]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 异常ID
 *       - in: path
 *         name: action
 *         required: true
 *         schema:
 *           type: string
 *           enum: [handle, ignore, reopen]
 *         description: 处理操作
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               notes:
 *                 type: string
 *                 description: 处理备注
 *     responses:
 *       200:
 *         description: 操作成功
 *       400:
 *         description: 无效的操作类型
 *       401:
 *         description: 未认证
 *       404:
 *         description: 异常记录不存在
 *       500:
 *         description: 服务器错误
 */
router.put('/:id/:action', authenticate, handleAnomaly);

export default router; 