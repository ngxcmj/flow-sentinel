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
const db_1 = __importDefault(require("../config/db"));
const uuid_1 = require("uuid");
class AnomalyModel {
    // 创建异常记录
    create(anomalyData) {
        return __awaiter(this, void 0, void 0, function* () {
            const id = (0, uuid_1.v4)();
            const query = `
      INSERT INTO anomalies (id, traffic_id, detected_at, type, confidence, status)
      VALUES (?, ?, CURRENT_TIMESTAMP, ?, ?, 'pending')
    `;
            yield db_1.default.execute(query, [
                id,
                anomalyData.traffic_id || null,
                anomalyData.type,
                anomalyData.confidence
            ]);
            return id;
        });
    }
    // 通过ID查找异常
    findById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const [rows] = yield db_1.default.execute('SELECT * FROM anomalies WHERE id = ?', [id]);
            const anomalies = rows;
            return anomalies.length > 0 ? anomalies[0] : null;
        });
    }
    // 获取异常列表（分页）
    findAll() {
        return __awaiter(this, arguments, void 0, function* (page = 0, size = 10, status, type, startDate, endDate) {
            let query = 'SELECT * FROM anomalies';
            let countQuery = 'SELECT COUNT(*) as total FROM anomalies';
            const params = [];
            const countParams = [];
            // 构建WHERE条件
            const conditions = [];
            if (status) {
                conditions.push('status = ?');
                params.push(status);
                countParams.push(status);
            }
            if (type) {
                conditions.push('type = ?');
                params.push(type);
                countParams.push(type);
            }
            if (startDate) {
                conditions.push('detected_at >= ?');
                params.push(startDate);
                countParams.push(startDate);
            }
            if (endDate) {
                conditions.push('detected_at <= ?');
                params.push(`${endDate} 23:59:59`);
                countParams.push(`${endDate} 23:59:59`);
            }
            if (conditions.length > 0) {
                const whereClause = ' WHERE ' + conditions.join(' AND ');
                query += whereClause;
                countQuery += whereClause;
            }
            // 添加排序和分页
            query += ' ORDER BY detected_at DESC LIMIT ? OFFSET ?';
            params.push(size, page * size);
            // 执行查询
            const [rows] = yield db_1.default.execute(query, params);
            const [countRows] = yield db_1.default.execute(countQuery, countParams);
            const anomalies = rows;
            const total = countRows[0].total;
            return { anomalies, total };
        });
    }
    // 处理异常
    handleAnomaly(id, anomalyData) {
        return __awaiter(this, void 0, void 0, function* () {
            const anomaly = yield this.findById(id);
            if (!anomaly)
                return false;
            const query = `
      UPDATE anomalies 
      SET status = ?, handled_by = ?, handled_at = CURRENT_TIMESTAMP, notes = ?
      WHERE id = ?
    `;
            const [result] = yield db_1.default.execute(query, [
                anomalyData.status,
                anomalyData.handled_by || null,
                anomalyData.notes || null,
                id
            ]);
            return result.affectedRows > 0;
        });
    }
    // 获取异常类型分布
    getAnomalyTypes() {
        return __awaiter(this, void 0, void 0, function* () {
            // 在实际应用中，这里应该从数据库中查询
            // 这里为了演示，返回模拟数据
            const types = [
                { name: 'SQL注入', value: 35, color: '#ef4444' },
                { name: 'XSS攻击', value: 28, color: '#f97316' },
                { name: '暴力破解', value: 22, color: '#eab308' },
                { name: 'DDoS', value: 12, color: '#3b82f6' },
                { name: '其他', value: 3, color: '#6b7280' }
            ];
            return types;
        });
    }
    // 获取24小时检测统计
    getHourlyDetections() {
        return __awaiter(this, void 0, void 0, function* () {
            // 在实际应用中，这里应该从数据库中查询
            // 这里为了演示，返回模拟数据
            const hours = [];
            for (let i = 0; i < 24; i++) {
                const hour = String(i).padStart(2, '0');
                hours.push({
                    hour: `${hour}:00`,
                    detected: Math.floor(Math.random() * 200 + 50),
                    blocked: Math.floor(Math.random() * 150 + 20),
                    allowed: Math.floor(Math.random() * 50 + 10)
                });
            }
            return hours;
        });
    }
    // 获取模型性能指标
    getModelPerformance() {
        return __awaiter(this, void 0, void 0, function* () {
            // 在实际应用中，这里应该从数据库中查询最新模型的性能指标
            // 这里为了演示，返回模拟数据
            return {
                accuracy: 96.8,
                precision: 94.2,
                recall: 98.1,
                f1Score: 96.1
            };
        });
    }
    // 获取实时检测状态
    getDetectionStatus() {
        return __awaiter(this, void 0, void 0, function* () {
            // 在实际应用中，这里应该从数据库中查询
            // 这里为了演示，返回模拟数据
            return {
                todayBlocked: 1247,
                pendingReview: 23,
                modelLastUpdate: '2小时前',
                modelVersion: 'v2.1.3'
            };
        });
    }
}
exports.default = new AnomalyModel();
