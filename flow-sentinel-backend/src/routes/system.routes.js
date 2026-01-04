"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = express_1.default.Router();
// 获取系统状态
router.get('/status', auth_middleware_1.authenticate, (req, res) => {
    res.status(200).json({
        status: 'running',
        uptime: '5天12小时34分钟',
        cpuUsage: 32.5,
        memoryUsage: 45.8,
        diskUsage: 68.2,
        version: '1.0.0',
        lastUpdate: '2023-10-15 08:30:00'
    });
});
// 获取系统日志
router.get('/logs', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), (req, res) => {
    const page = parseInt(req.query.page) || 0;
    const size = parseInt(req.query.size) || 10;
    const level = req.query.level;
    // 模拟分页数据
    const logs = Array(size).fill(0).map((_, i) => ({
        id: `log-${page * size + i + 1}`,
        timestamp: new Date(Date.now() - (page * size + i) * 60000).toISOString(),
        level: ['info', 'warning', 'error'][Math.floor(Math.random() * 3)],
        message: `系统日志消息示例 ${page * size + i + 1}`,
        source: ['system', 'api', 'database', 'auth'][Math.floor(Math.random() * 4)]
    }));
    res.status(200).json({
        content: logs,
        currentPage: page,
        totalPages: 10,
        pageSize: size,
        totalItems: 100,
        hasNext: page < 9,
        hasPrevious: page > 0
    });
});
// 获取系统配置
router.get('/config', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), (req, res) => {
    res.status(200).json({
        apiRateLimit: 1000,
        logRetentionDays: 30,
        anomalyDetectionEnabled: true,
        notificationsEnabled: true,
        autoBlockEnabled: true,
        blockThreshold: 0.85,
        modelUpdateInterval: 7,
        backupInterval: 24
    });
});
// 更新系统配置
router.put('/config', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), (req, res) => {
    // 在实际应用中，这里应该保存配置
    res.status(200).json({ message: '系统配置已更新' });
});
exports.default = router;
