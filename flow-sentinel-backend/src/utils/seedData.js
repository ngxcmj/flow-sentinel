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
const promise_1 = __importDefault(require("mysql2/promise"));
const dotenv_1 = __importDefault(require("dotenv"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const uuid_1 = require("uuid");
dotenv_1.default.config();
const initDatabase = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // 创建数据库连接
        const connection = yield promise_1.default.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'root',
            multipleStatements: true
        });
        console.log('数据库连接成功');
        // 创建数据库
        yield connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'flow_sentinel'}`);
        console.log(`数据库 ${process.env.DB_NAME || 'flow_sentinel'} 创建成功`);
        // 使用数据库
        yield connection.query(`USE ${process.env.DB_NAME || 'flow_sentinel'}`);
        // 创建用户表
        yield connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(100) NOT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        department VARCHAR(100),
        role VARCHAR(20) NOT NULL,
        status ENUM('active', 'inactive', 'pending') NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP NULL
      )
    `);
        console.log('用户表创建成功');
        // 创建流量数据表
        yield connection.query(`
      CREATE TABLE IF NOT EXISTS traffic_data (
        id VARCHAR(36) PRIMARY KEY,
        request_ip VARCHAR(50) NOT NULL,
        request_method VARCHAR(10) NOT NULL,
        request_path VARCHAR(255) NOT NULL,
        request_query TEXT,
        request_body TEXT,
        request_headers TEXT,
        response_status INT NOT NULL,
        response_time INT NOT NULL,
        user_agent TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        is_anomaly BOOLEAN DEFAULT FALSE
      )
    `);
        console.log('流量数据表创建成功');
        // 创建异常表
        yield connection.query(`
      CREATE TABLE IF NOT EXISTS anomalies (
        id VARCHAR(36) PRIMARY KEY,
        traffic_id VARCHAR(36),
        detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        type VARCHAR(50) NOT NULL,
        confidence DECIMAL(5,2) NOT NULL,
        status ENUM('pending', 'handled', 'ignored') NOT NULL DEFAULT 'pending',
        handled_by VARCHAR(36),
        handled_at TIMESTAMP NULL,
        notes TEXT,
        FOREIGN KEY (traffic_id) REFERENCES traffic_data(id) ON DELETE SET NULL,
        FOREIGN KEY (handled_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `);
        console.log('异常表创建成功');
        // 创建系统日志表
        yield connection.query(`
      CREATE TABLE IF NOT EXISTS system_logs (
        id VARCHAR(36) PRIMARY KEY,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        level ENUM('info', 'warning', 'error') NOT NULL,
        message TEXT NOT NULL,
        source VARCHAR(50) NOT NULL
      )
    `);
        console.log('系统日志表创建成功');
        // 检查是否已有管理员用户
        const [rows] = yield connection.query('SELECT * FROM users WHERE role = ?', ['admin']);
        if (rows.length === 0) {
            // 创建默认管理员用户
            const adminId = (0, uuid_1.v4)();
            const hashedPassword = yield bcryptjs_1.default.hash('admin123', 10);
            yield connection.query('INSERT INTO users (id, username, password, name, email, role, status) VALUES (?, ?, ?, ?, ?, ?, ?)', [adminId, 'admin', hashedPassword, '系统管理员', 'admin@example.com', 'admin', 'active']);
            console.log('默认管理员用户创建成功');
            console.log('用户名: admin');
            console.log('密码: admin123');
        }
        else {
            console.log('管理员用户已存在，跳过创建');
        }
        console.log('数据库初始化完成');
        process.exit(0);
    }
    catch (error) {
        console.error('数据库初始化失败:', error);
        process.exit(1);
    }
});
initDatabase();
