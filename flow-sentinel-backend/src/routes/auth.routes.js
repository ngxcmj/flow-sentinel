"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_controller_1 = require("../controllers/auth.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = express_1.default.Router();
/**
 * @swagger
 * tags:
 *   name: 认证
 *   description: 用户认证与授权API
 */
/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: 用户登录
 *     tags: [认证]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 description: 用户名
 *               password:
 *                 type: string
 *                 description: 密码
 *     responses:
 *       200:
 *         description: 登录成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   description: JWT令牌
 *                 user:
 *                   type: object
 *                   description: 用户信息
 *       401:
 *         description: 认证失败
 *       500:
 *         description: 服务器错误
 */
router.post('/login', auth_controller_1.login);
/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: 用户注册
 *     tags: [认证]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *               - name
 *               - email
 *             properties:
 *               username:
 *                 type: string
 *                 description: 用户名
 *               password:
 *                 type: string
 *                 description: 密码
 *               name:
 *                 type: string
 *                 description: 姓名
 *               email:
 *                 type: string
 *                 description: 电子邮件
 *               department:
 *                 type: string
 *                 description: 部门
 *     responses:
 *       201:
 *         description: 注册成功
 *       400:
 *         description: 请求参数错误
 *       409:
 *         description: 用户名已存在
 *       500:
 *         description: 服务器错误
 */
router.post('/register', auth_controller_1.register);
/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: 获取当前用户信息
 *     tags: [认证]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 成功获取用户信息
 *       401:
 *         description: 未认证
 *       404:
 *         description: 用户不存在
 *       500:
 *         description: 服务器错误
 */
router.get('/me', auth_middleware_1.authenticate, auth_controller_1.getCurrentUser);
/**
 * @swagger
 * /api/auth/refresh-token:
 *   post:
 *     summary: 刷新令牌
 *     tags: [认证]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 成功刷新令牌
 *       401:
 *         description: 未认证
 *       404:
 *         description: 用户不存在
 *       500:
 *         description: 服务器错误
 */
router.post('/refresh-token', auth_middleware_1.authenticate, auth_controller_1.refreshToken);
exports.default = router;
