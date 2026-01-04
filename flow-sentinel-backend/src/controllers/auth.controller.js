"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.refreshToken = exports.getCurrentUser = exports.register = exports.login = void 0;
const user_model_1 = __importDefault(require("../models/user.model"));
const jwt_1 = require("../utils/jwt");
const login = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { username, password } = req.body;
        // 验证请求体
        if (!username || !password) {
            return res.status(400).json({ message: '用户名和密码不能为空' });
        }
        // 查找用户
        const user = yield user_model_1.default.findByUsername(username);
        if (!user) {
            return res.status(401).json({ message: '用户名或密码错误' });
        }
        // 验证密码
        const isPasswordValid = yield user_model_1.default.verifyPassword(user, password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: '用户名或密码错误' });
        }
        // 更新最后登录时间
        yield user_model_1.default.updateLastLogin(user.id);
        // 生成令牌
        const token = (0, jwt_1.generateToken)({
            userId: user.id,
            username: user.username,
            role: user.role
        });
        // 返回用户信息和令牌
        return res.status(200).json({
            token,
            user: user_model_1.default.sanitizeUser(user)
        });
    }
    catch (error) {
        console.error('登录错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.login = login;
const register = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { username, password, name, email, department } = req.body;
        // 验证请求体
        if (!username || !password || !name || !email) {
            return res.status(400).json({ message: '请提供所有必填字段' });
        }
        // 检查用户名是否已存在
        const existingUser = yield user_model_1.default.findByUsername(username);
        if (existingUser) {
            return res.status(409).json({ message: '用户名已存在' });
        }
        // 创建用户
        yield user_model_1.default.create({
            username,
            password,
            name,
            email,
            department,
            role: 'user' // 默认角色
        });
        return res.status(201).json({ message: '注册成功' });
    }
    catch (error) {
        console.error('注册错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.register = register;
const getCurrentUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            return res.status(401).json({ message: '未认证' });
        }
        const user = yield user_model_1.default.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: '用户不存在' });
        }
        return res.status(200).json(user_model_1.default.sanitizeUser(user));
    }
    catch (error) {
        console.error('获取当前用户错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getCurrentUser = getCurrentUser;
const refreshToken = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            return res.status(401).json({ message: '未认证' });
        }
        const user = yield user_model_1.default.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: '用户不存在' });
        }
        // 生成新令牌
        const token = (0, jwt_1.generateToken)({
            userId: user.id,
            username: user.username,
            role: user.role
        });
        return res.status(200).json({ token });
    }
    catch (error) {
        console.error('刷新令牌错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.refreshToken = refreshToken;
