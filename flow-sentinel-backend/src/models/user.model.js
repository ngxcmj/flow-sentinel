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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const uuid_1 = require("uuid");
class UserModel {
    // 创建用户
    create(userData) {
        return __awaiter(this, void 0, void 0, function* () {
            const id = (0, uuid_1.v4)();
            const hashedPassword = yield bcryptjs_1.default.hash(userData.password, 10);
            const query = `
      INSERT INTO users (id, username, password, name, email, department, role, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
    `;
            yield db_1.default.execute(query, [
                id,
                userData.username,
                hashedPassword,
                userData.name,
                userData.email,
                userData.department || null,
                userData.role
            ]);
            return id;
        });
    }
    // 通过用户名查找用户
    findByUsername(username) {
        return __awaiter(this, void 0, void 0, function* () {
            const [rows] = yield db_1.default.execute('SELECT * FROM users WHERE username = ?', [username]);
            const users = rows;
            return users.length > 0 ? users[0] : null;
        });
    }
    // 通过ID查找用户
    findById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const [rows] = yield db_1.default.execute('SELECT * FROM users WHERE id = ?', [id]);
            const users = rows;
            return users.length > 0 ? users[0] : null;
        });
    }
    // 获取所有用户（分页）
    findAll() {
        return __awaiter(this, arguments, void 0, function* (page = 0, size = 10, role, status, search) {
            // 基础查询
            let query = 'SELECT * FROM users';
            let countQuery = 'SELECT COUNT(*) as total FROM users';
            const params = [];
            const countParams = [];
            // 确保page和size是数字类型
            const pageNum = Number(page);
            const sizeNum = Number(size);
            // 构建WHERE条件
            const conditions = [];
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
                const [rows] = yield db_1.default.execute(query, params);
                const [countRows] = yield db_1.default.execute(countQuery, countParams);
                const users = rows.map(user => this.sanitizeUser(user));
                const total = countRows[0].total;
                return { users, total };
            }
            catch (error) {
                console.error('SQL执行错误:', error);
                // 尝试使用不同的方式执行查询
                const [rows] = yield db_1.default.query(query, params);
                const [countRows] = yield db_1.default.query(countQuery, countParams);
                const users = rows.map(user => this.sanitizeUser(user));
                const total = countRows[0].total;
                return { users, total };
            }
        });
    }
    // 更新用户
    update(id, userData) {
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield this.findById(id);
            if (!user)
                return false;
            const fields = [];
            const values = [];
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
            if (fields.length === 0)
                return true;
            const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
            values.push(id);
            const [result] = yield db_1.default.execute(query, values);
            return result.affectedRows > 0;
        });
    }
    // 删除用户
    delete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db_1.default.execute('DELETE FROM users WHERE id = ?', [id]);
            return result.affectedRows > 0;
        });
    }
    // 更新最后登录时间
    updateLastLogin(id) {
        return __awaiter(this, void 0, void 0, function* () {
            yield db_1.default.execute('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [id]);
        });
    }
    // 重置密码
    resetPassword(id, newPassword) {
        return __awaiter(this, void 0, void 0, function* () {
            const hashedPassword = yield bcryptjs_1.default.hash(newPassword, 10);
            const [result] = yield db_1.default.execute('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id]);
            return result.affectedRows > 0;
        });
    }
    // 验证密码
    verifyPassword(user, password) {
        return __awaiter(this, void 0, void 0, function* () {
            return bcryptjs_1.default.compare(password, user.password);
        });
    }
    // 移除敏感信息
    sanitizeUser(user) {
        const { password } = user, userWithoutPassword = __rest(user, ["password"]);
        return userWithoutPassword;
    }
}
exports.default = new UserModel();
