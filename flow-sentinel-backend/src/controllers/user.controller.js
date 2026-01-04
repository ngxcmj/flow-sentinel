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
exports.changePassword = exports.resetPassword = exports.deleteUser = exports.updateUser = exports.createUser = exports.getUserById = exports.getUsers = void 0;
const user_model_1 = __importDefault(require("../models/user.model"));
const helpers_1 = require("../utils/helpers");
const getUsers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const page = parseInt(req.query.page) || 0;
        const size = parseInt(req.query.size) || 10;
        const role = req.query.role;
        const status = req.query.status;
        const search = req.query.search;
        const { users, total } = yield user_model_1.default.findAll(page, size, role, status, search);
        return res.status(200).json({
            content: users,
            currentPage: page,
            totalPages: Math.ceil(total / size),
            pageSize: size,
            totalItems: total,
            hasNext: page < Math.ceil(total / size) - 1,
            hasPrevious: page > 0
        });
    }
    catch (error) {
        console.error('获取用户列表错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getUsers = getUsers;
const getUserById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        const user = yield user_model_1.default.findById(id);
        if (!user) {
            return res.status(404).json({ message: '用户不存在' });
        }
        return res.status(200).json(user_model_1.default.sanitizeUser(user));
    }
    catch (error) {
        console.error('获取用户详情错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getUserById = getUserById;
const createUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { username, name, email, department, role } = req.body;
        // 验证请求体
        if (!username || !name || !email || !role) {
            return res.status(400).json({ message: '请提供所有必填字段' });
        }
        // 检查用户名是否已存在
        const existingUser = yield user_model_1.default.findByUsername(username);
        if (existingUser) {
            return res.status(409).json({ message: '用户名已存在' });
        }
        // 生成随机密码
        const password = (0, helpers_1.generateRandomPassword)(12);
        // 创建用户
        const userId = yield user_model_1.default.create({
            username,
            password,
            name,
            email,
            department,
            role
        });
        return res.status(201).json({
            message: '用户创建成功',
            userId,
            initialPassword: password // 在实际应用中，应该通过邮件发送而不是直接返回
        });
    }
    catch (error) {
        console.error('创建用户错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.createUser = createUser;
const updateUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        const { name, email, department, role, status } = req.body;
        // 验证请求体
        if (!name && !email && !department && !role && !status) {
            return res.status(400).json({ message: '请提供至少一个要更新的字段' });
        }
        // 更新用户
        const result = yield user_model_1.default.update(id, {
            name,
            email,
            department,
            role,
            status
        });
        if (!result) {
            return res.status(404).json({ message: '用户不存在' });
        }
        return res.status(200).json({ message: '用户更新成功' });
    }
    catch (error) {
        console.error('更新用户错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.updateUser = updateUser;
const deleteUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        // 删除用户
        const result = yield user_model_1.default.delete(id);
        if (!result) {
            return res.status(404).json({ message: '用户不存在' });
        }
        return res.status(200).json({ message: '用户删除成功' });
    }
    catch (error) {
        console.error('删除用户错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.deleteUser = deleteUser;
const resetPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        // 生成随机密码
        const newPassword = (0, helpers_1.generateRandomPassword)(12);
        // 重置密码
        const result = yield user_model_1.default.resetPassword(id, newPassword);
        if (!result) {
            return res.status(404).json({ message: '用户不存在' });
        }
        return res.status(200).json({
            message: '密码重置成功',
            newPassword // 在实际应用中，应该通过邮件发送而不是直接返回
        });
    }
    catch (error) {
        console.error('重置密码错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.resetPassword = resetPassword;
const changePassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            return res.status(401).json({ message: '未认证' });
        }
        const { currentPassword, newPassword } = req.body;
        // 验证请求体
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: '请提供当前密码和新密码' });
        }
        // 获取用户
        const user = yield user_model_1.default.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: '用户不存在' });
        }
        // 验证当前密码
        const isPasswordValid = yield user_model_1.default.verifyPassword(user, currentPassword);
        if (!isPasswordValid) {
            return res.status(401).json({ message: '当前密码错误' });
        }
        // 更新密码
        yield user_model_1.default.resetPassword(user.id, newPassword);
        return res.status(200).json({ message: '密码修改成功' });
    }
    catch (error) {
        console.error('修改密码错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.changePassword = changePassword;
