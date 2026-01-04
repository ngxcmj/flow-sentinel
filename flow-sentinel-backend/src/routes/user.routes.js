"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const user_controller_1 = require("../controllers/user.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = express_1.default.Router();
// 获取用户列表（仅管理员）
router.get('/', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), user_controller_1.getUsers);
// 获取用户详情（仅管理员）
router.get('/:id', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), user_controller_1.getUserById);
// 创建用户（仅管理员）
router.post('/', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), user_controller_1.createUser);
// 更新用户（仅管理员）
router.put('/:id', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), user_controller_1.updateUser);
// 删除用户（仅管理员）
router.delete('/:id', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), user_controller_1.deleteUser);
// 重置密码（仅管理员）
router.post('/:id/reset-password', auth_middleware_1.authenticate, (0, auth_middleware_1.checkRole)(['admin']), user_controller_1.resetPassword);
// 修改密码（所有已认证用户）
router.post('/change-password', auth_middleware_1.authenticate, user_controller_1.changePassword);
exports.default = router;
