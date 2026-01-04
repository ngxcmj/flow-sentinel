import express from 'express';
import { 
  getUsers, 
  getUserById, 
  createUser, 
  updateUser, 
  deleteUser, 
  resetPassword,
  changePassword
} from '../controllers/user.controller';
import { authenticate, checkRole } from '../middlewares/auth.middleware';

const router = express.Router();

// 获取用户列表（仅管理员）
router.get('/', authenticate, checkRole(['admin']), getUsers);

// 获取用户详情（仅管理员）
router.get('/:id', authenticate, checkRole(['admin']), getUserById);

// 创建用户（仅管理员）
router.post('/', authenticate, checkRole(['admin']), createUser);

// 更新用户（仅管理员）
router.put('/:id', authenticate, checkRole(['admin']), updateUser);

// 删除用户（仅管理员）
router.delete('/:id', authenticate, checkRole(['admin']), deleteUser);

// 重置密码（仅管理员）
router.post('/:id/reset-password', authenticate, checkRole(['admin']), resetPassword);

// 修改密码（所有已认证用户）
router.post('/change-password', authenticate, changePassword);

export default router; 