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
class TrainingModel {
    // 创建训练任务
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const id = (0, uuid_1.v4)();
            const query = `
      INSERT INTO training_jobs 
      (id, model_id, status, config, total_epochs, created_by)
      VALUES (?, ?, 'pending', ?, ?, ?)
    `;
            yield db_1.default.execute(query, [
                id,
                data.model_id,
                data.config ? JSON.stringify(data.config) : null,
                data.total_epochs || 100,
                data.created_by || null
            ]);
            return id;
        });
    }
    // 通过ID获取训练任务
    findById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const [rows] = yield db_1.default.execute('SELECT * FROM training_jobs WHERE id = ?', [id]);
            const jobs = rows;
            if (jobs.length === 0)
                return null;
            const job = jobs[0];
            return Object.assign(Object.assign({}, job), { config: typeof job.config === 'string' ? JSON.parse(job.config) : job.config });
        });
    }
    // 获取模型的训练任务列表
    findByModelId(modelId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [rows] = yield db_1.default.execute('SELECT * FROM training_jobs WHERE model_id = ? ORDER BY created_at DESC', [modelId]);
            return rows.map(job => (Object.assign(Object.assign({}, job), { config: typeof job.config === 'string' ? JSON.parse(job.config) : job.config })));
        });
    }
    // 获取所有训练任务（分页）
    findAll() {
        return __awaiter(this, arguments, void 0, function* (page = 0, size = 10, status) {
            let query = 'SELECT * FROM training_jobs';
            let countQuery = 'SELECT COUNT(*) as total FROM training_jobs';
            const params = [];
            const countParams = [];
            if (status) {
                query += ' WHERE status = ?';
                countQuery += ' WHERE status = ?';
                params.push(status);
                countParams.push(status);
            }
            query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
            params.push(size, page * size);
            const [rows] = yield db_1.default.execute(query, params);
            const [countRows] = yield db_1.default.execute(countQuery, countParams);
            return {
                jobs: rows.map(job => (Object.assign(Object.assign({}, job), { config: typeof job.config === 'string' ? JSON.parse(job.config) : job.config }))),
                total: countRows[0].total
            };
        });
    }
    // 获取正在运行的任务
    findRunning() {
        return __awaiter(this, void 0, void 0, function* () {
            const [rows] = yield db_1.default.execute('SELECT * FROM training_jobs WHERE status = ? ORDER BY started_at ASC', ['running']);
            return rows.map(job => (Object.assign(Object.assign({}, job), { config: typeof job.config === 'string' ? JSON.parse(job.config) : job.config })));
        });
    }
    // 更新训练任务
    update(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const fields = [];
            const params = [];
            if (data.status !== undefined) {
                fields.push('status = ?');
                params.push(data.status);
                // 根据状态自动更新时间戳
                if (data.status === 'running') {
                    fields.push('started_at = CURRENT_TIMESTAMP');
                }
                else if (data.status === 'completed' || data.status === 'failed' || data.status === 'cancelled') {
                    fields.push('completed_at = CURRENT_TIMESTAMP');
                }
            }
            if (data.progress !== undefined) {
                fields.push('progress = ?');
                params.push(data.progress);
            }
            if (data.current_epoch !== undefined) {
                fields.push('current_epoch = ?');
                params.push(data.current_epoch);
            }
            if (data.current_loss !== undefined) {
                fields.push('current_loss = ?');
                params.push(data.current_loss);
            }
            if (data.best_accuracy !== undefined) {
                fields.push('best_accuracy = ?');
                params.push(data.best_accuracy);
            }
            if (data.error_message !== undefined) {
                fields.push('error_message = ?');
                params.push(data.error_message);
            }
            if (fields.length === 0)
                return false;
            params.push(id);
            const query = `UPDATE training_jobs SET ${fields.join(', ')} WHERE id = ?`;
            const [result] = yield db_1.default.execute(query, params);
            return result.affectedRows > 0;
        });
    }
    // 开始训练任务
    start(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.update(id, { status: 'running' });
        });
    }
    // 完成训练任务
    complete(id, accuracy) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.update(id, {
                status: 'completed',
                progress: 100,
                best_accuracy: accuracy
            });
        });
    }
    // 训练任务失败
    fail(id, errorMessage) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.update(id, {
                status: 'failed',
                error_message: errorMessage
            });
        });
    }
    // 取消训练任务
    cancel(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const job = yield this.findById(id);
            if (!job)
                return false;
            // 只能取消待处理或运行中的任务
            if (job.status !== 'pending' && job.status !== 'running') {
                return false;
            }
            return this.update(id, { status: 'cancelled' });
        });
    }
    // 更新训练进度
    updateProgress(id, progress, currentEpoch, currentLoss) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.update(id, {
                progress,
                current_epoch: currentEpoch,
                current_loss: currentLoss
            });
        });
    }
    // 删除训练任务
    delete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db_1.default.execute('DELETE FROM training_jobs WHERE id = ?', [id]);
            return result.affectedRows > 0;
        });
    }
}
exports.default = new TrainingModel();
