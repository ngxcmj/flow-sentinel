"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkRole = exports.authenticate = void 0;
const jwt_1 = require("../utils/jwt");
const authenticate = (req, res, next) => {
    try {
        // 从请求头获取token
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: '未提供认证令牌' });
        }
        // 提取token
        const token = authHeader.split(' ')[1];
        // 验证token
        const decoded = (0, jwt_1.verifyToken)(token);
        if (!decoded) {
            return res.status(401).json({ message: '无效或过期的令牌' });
        }
        // 将用户信息添加到请求对象
        req.user = {
            userId: decoded.userId,
            username: decoded.username,
            role: decoded.role
        };
        next();
    }
    catch (error) {
        return res.status(401).json({ message: '认证失败' });
    }
};
exports.authenticate = authenticate;
// 角色检查中间件
const checkRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: '用户未认证' });
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: '权限不足' });
        }
        next();
    };
};
exports.checkRole = checkRole;
