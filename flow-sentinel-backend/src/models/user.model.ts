import pool from '../config/db';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  email: string;
  department?: string;
  role: string;
  status: 'active' | 'inactive' | 'pending';
  created_at: Date;
  last_login?: Date;
}

export interface UserCreate {
  username: string;
  password: string;
  name: string;
  email: string;
  department?: string;
  role: string;
}

export interface UserUpdate {
  name?: string;
  email?: string;
  department?: string;
  role?: string;
  status?: 'active' | 'inactive' | 'pending';
}

export interface UserResponse {
  id: string;
  username: string;
  name: string;
  email: string;
  department?: string;
  role: string;
  status: string;
  last_login?: Date;
}

class UserModel {
  // 创建用户
  async create(userData: UserCreate): Promise<string> {
    const id = uuidv4();
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const query = `
      INSERT INTO users (id, username, password, name, email, department, role, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
    `;
    
    await pool.execute(query, [
      id,
      userData.username,
      hashedPassword,
      userData.name,
      userData.email,
      userData.department || null,
      userData.role
    ]);
    
    return id;
  }
  
  // 通过用户名查找用户
  async findByUsername(username: string): Promise<User | null> {
    const [rows] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
    const users = rows as User[];
    return users.length > 0 ? users[0] : null;
  }
  
  // 通过ID查找用户
  async findById(id: string): Promise<User | null> {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    const users = rows as User[];
    return users.length > 0 ? users[0] : null;
  }
  
  // 获取所有用户（分页）
  async findAll(page: number = 0, size: number = 10, role?: string, status?: string, search?: string): Promise<{users: UserResponse[], total: number}> {
    // 基础查询
    let query = 'SELECT * FROM users';
    let countQuery = 'SELECT COUNT(*) as total FROM users';
    const params: any[] = [];
    const countParams: any[] = [];
    
    // 确保page和size是数字类型
    const pageNum = Number(page);
    const sizeNum = Number(size);
    
    // 构建WHERE条件
    const conditions: string[] = [];
    
    // 只有当role有值且不为undefined时才添加条件
    if (role && role !== 'undefined' && role !== 'all') {
      conditions.push('role = ?');
      params.push(role);
      countParams.push(role);
    }
    
    // 只有当status有值且不为undefined时才添加条件
    if (status && status !== 'undefined') {
      conditions.push('status = ?');
      params.push(status);
      countParams.push(status);
    }
    
    // 只有当search有值且不为undefined时才添加条件
    if (search && search !== 'undefined') {
      conditions.push('(username LIKE ? OR name LIKE ? OR email LIKE ? OR department LIKE ?)');
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam, searchParam);
      countParams.push(searchParam, searchParam, searchParam, searchParam);
    }
    
    // 添加WHERE子句
    if (conditions.length > 0) {
      const whereClause = ' WHERE ' + conditions.join(' AND ');
      query += whereClause;
      countQuery += whereClause;
    }
    
    // 添加排序和分页
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    
    // 使用原始数字值而不是再次转换
    params.push(sizeNum, pageNum * sizeNum);
    
    console.log('SQL查询:', query);
    console.log('参数:', JSON.stringify(params));
    
    try {
      // 执行查询
      const [rows] = await pool.execute(query, params);
      const [countRows] = await pool.execute(countQuery, countParams);
      
      const users = (rows as User[]).map(user => this.sanitizeUser(user));
      const total = (countRows as any[])[0].total;
      
      return { users, total };
    } catch (error) {
      console.error('SQL执行错误:', error);
      // 尝试使用不同的方式执行查询
      const [rows] = await pool.query(query, params);
      const [countRows] = await pool.query(countQuery, countParams);
      
      const users = (rows as User[]).map(user => this.sanitizeUser(user));
      const total = (countRows as any[])[0].total;
      
      return { users, total };
    }
  }
  
  // 更新用户
  async update(id: string, userData: UserUpdate): Promise<boolean> {
    const user = await this.findById(id);
    if (!user) return false;
    
    const fields: string[] = [];
    const values: any[] = [];
    
    if (userData.name) {
      fields.push('name = ?');
      values.push(userData.name);
    }
    
    if (userData.email) {
      fields.push('email = ?');
      values.push(userData.email);
    }
    
    if (userData.department !== undefined) {
      fields.push('department = ?');
      values.push(userData.department || null);
    }
    
    if (userData.role) {
      fields.push('role = ?');
      values.push(userData.role);
    }
    
    if (userData.status) {
      fields.push('status = ?');
      values.push(userData.status);
    }
    
    if (fields.length === 0) return true;
    
    const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    values.push(id);
    
    const [result] = await pool.execute(query, values);
    return (result as any).affectedRows > 0;
  }
  
  // 删除用户
  async delete(id: string): Promise<boolean> {
    const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [id]);
    return (result as any).affectedRows > 0;
  }
  
  // 更新最后登录时间
  async updateLastLogin(id: string): Promise<void> {
    await pool.execute(
      'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );
  }
  
  // 重置密码
  async resetPassword(id: string, newPassword: string): Promise<boolean> {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const [result] = await pool.execute(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, id]
    );
    return (result as any).affectedRows > 0;
  }
  
  // 验证密码
  async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }
  
  // 移除敏感信息
  sanitizeUser(user: User): UserResponse {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword as UserResponse;
  }
}

export default new UserModel(); 