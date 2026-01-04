import { Request, Response } from 'express';
import UserModel from '../models/user.model';
import { generateToken } from '../utils/jwt';
import { generateRandomPassword } from '../utils/helpers';

export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    // 验证请求体
    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码不能为空' });
    }

    // 查找用户
    const user = await UserModel.findByUsername(username);
    if (!user) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    // 验证密码
    const isPasswordValid = await UserModel.verifyPassword(user, password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    // 更新最后登录时间
    await UserModel.updateLastLogin(user.id);

    // 生成令牌
    const token = generateToken({
      userId: user.id,
      username: user.username,
      role: user.role
    });

    // 返回用户信息和令牌
    return res.status(200).json({
      token,
      user: UserModel.sanitizeUser(user)
    });
  } catch (error) {
    console.error('登录错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const { username, password, name, email, department } = req.body;

    // 验证请求体
    if (!username || !password || !name || !email) {
      return res.status(400).json({ message: '请提供所有必填字段' });
    }

    // 检查用户名是否已存在
    const existingUser = await UserModel.findByUsername(username);
    if (existingUser) {
      return res.status(409).json({ message: '用户名已存在' });
    }

    // 创建用户
    await UserModel.create({
      username,
      password,
      name,
      email,
      department,
      role: 'user' // 默认角色
    });

    return res.status(201).json({ message: '注册成功' });
  } catch (error) {
    console.error('注册错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '未认证' });
    }

    const user = await UserModel.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    return res.status(200).json(UserModel.sanitizeUser(user));
  } catch (error) {
    console.error('获取当前用户错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '未认证' });
    }

    const user = await UserModel.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 生成新令牌
    const token = generateToken({
      userId: user.id,
      username: user.username,
      role: user.role
    });

    return res.status(200).json({ token });
  } catch (error) {
    console.error('刷新令牌错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
}; 