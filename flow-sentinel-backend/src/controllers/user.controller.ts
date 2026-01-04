import { Request, Response } from 'express';
import UserModel from '../models/user.model';
import { generateRandomPassword } from '../utils/helpers';
import bcrypt from 'bcryptjs';

export const getUsers = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 0;
    const size = parseInt(req.query.size as string) || 10;
    const role = req.query.role as string;
    const status = req.query.status as string;
    const search = req.query.search as string;
    
    const { users, total } = await UserModel.findAll(page, size, role, status, search);
    
    return res.status(200).json({
      content: users,
      currentPage: page,
      totalPages: Math.ceil(total / size),
      pageSize: size,
      totalItems: total,
      hasNext: page < Math.ceil(total / size) - 1,
      hasPrevious: page > 0
    });
  } catch (error) {
    console.error('获取用户列表错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const getUserById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    
    const user = await UserModel.findById(id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    return res.status(200).json(UserModel.sanitizeUser(user));
  } catch (error) {
    console.error('获取用户详情错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const { username, name, email, department, role } = req.body;
    
    // 验证请求体
    if (!username || !name || !email || !role) {
      return res.status(400).json({ message: '请提供所有必填字段' });
    }
    
    // 检查用户名是否已存在
    const existingUser = await UserModel.findByUsername(username);
    if (existingUser) {
      return res.status(409).json({ message: '用户名已存在' });
    }
    
    // 生成随机密码
    const password = generateRandomPassword(12);
    
    // 创建用户
    const userId = await UserModel.create({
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
  } catch (error) {
    console.error('创建用户错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const { name, email, department, role, status } = req.body;
    
    // 验证请求体
    if (!name && !email && !department && !role && !status) {
      return res.status(400).json({ message: '请提供至少一个要更新的字段' });
    }
    
    // 更新用户
    const result = await UserModel.update(id, {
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
  } catch (error) {
    console.error('更新用户错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    
    // 删除用户
    const result = await UserModel.delete(id);
    
    if (!result) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    return res.status(200).json({ message: '用户删除成功' });
  } catch (error) {
    console.error('删除用户错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    
    // 生成随机密码
    const newPassword = generateRandomPassword(12);
    
    // 重置密码
    const result = await UserModel.resetPassword(id, newPassword);
    
    if (!result) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    return res.status(200).json({ 
      message: '密码重置成功',
      newPassword // 在实际应用中，应该通过邮件发送而不是直接返回
    });
  } catch (error) {
    console.error('重置密码错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const changePassword = async (req: Request, res: Response) => {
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
    const user = await UserModel.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    // 验证当前密码
    const isPasswordValid = await UserModel.verifyPassword(user, currentPassword);
    if (!isPasswordValid) {
      return res.status(401).json({ message: '当前密码错误' });
    }
    
    // 更新密码
    await UserModel.resetPassword(user.id, newPassword);
    
    return res.status(200).json({ message: '密码修改成功' });
  } catch (error) {
    console.error('修改密码错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
}; 