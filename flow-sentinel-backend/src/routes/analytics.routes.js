"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = express_1.default.Router();
// 获取流量统计
router.get('/traffic', auth_middleware_1.authenticate, (req, res) => {
    res.status(200).json({
        totalRequests: 2456789,
        averageResponseTime: 120,
        errorRate: 2.3,
        uniqueVisitors: 45678,
        topPaths: [
            { path: '/api/users', count: 45678 },
            { path: '/api/products', count: 34567 },
            { path: '/api/orders', count: 23456 },
            { path: '/api/auth/login', count: 12345 },
            { path: '/api/cart', count: 9876 }
        ],
        trafficByHour: Array(24).fill(0).map((_, i) => ({
            hour: i,
            requests: Math.floor(Math.random() * 10000 + 5000)
        }))
    });
});
// 获取地理分布
router.get('/geo', auth_middleware_1.authenticate, (req, res) => {
    res.status(200).json({
        countries: [
            { name: '中国', value: 65.4 },
            { name: '美国', value: 12.3 },
            { name: '日本', value: 5.6 },
            { name: '韩国', value: 4.2 },
            { name: '其他', value: 12.5 }
        ],
        cities: [
            { name: '北京', value: 25.3 },
            { name: '上海', value: 18.7 },
            { name: '广州', value: 12.4 },
            { name: '深圳', value: 10.2 },
            { name: '杭州', value: 8.6 },
            { name: '其他', value: 24.8 }
        ]
    });
});
// 获取设备统计
router.get('/devices', auth_middleware_1.authenticate, (req, res) => {
    res.status(200).json({
        browsers: [
            { name: 'Chrome', value: 62.5 },
            { name: 'Firefox', value: 15.3 },
            { name: 'Safari', value: 12.8 },
            { name: 'Edge', value: 7.2 },
            { name: '其他', value: 2.2 }
        ],
        os: [
            { name: 'Windows', value: 45.6 },
            { name: 'macOS', value: 25.3 },
            { name: 'iOS', value: 15.7 },
            { name: 'Android', value: 12.3 },
            { name: '其他', value: 1.1 }
        ],
        devices: [
            { name: '桌面', value: 68.5 },
            { name: '移动', value: 28.3 },
            { name: '平板', value: 3.2 }
        ]
    });
});
// 获取异常分析
router.get('/anomalies', auth_middleware_1.authenticate, (req, res) => {
    res.status(200).json({
        totalDetected: 5842,
        byType: [
            { name: 'SQL注入', value: 35 },
            { name: 'XSS攻击', value: 28 },
            { name: '暴力破解', value: 22 },
            { name: 'DDoS', value: 12 },
            { name: '其他', value: 3 }
        ],
        byRisk: [
            { name: '高风险', value: 1245 },
            { name: '中风险', value: 2356 },
            { name: '低风险', value: 2241 }
        ],
        byStatus: [
            { name: '已处理', value: 4321 },
            { name: '待处理', value: 1245 },
            { name: '已忽略', value: 276 }
        ],
        trend: Array(30).fill(0).map((_, i) => ({
            date: `2023-10-${String(i + 1).padStart(2, '0')}`,
            count: Math.floor(Math.random() * 300 + 100)
        }))
    });
});
exports.default = router;
