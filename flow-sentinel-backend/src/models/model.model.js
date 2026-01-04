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
class ModelModel {
    // 获取所有模型
    findAll(type, status) {
        return __awaiter(this, void 0, void 0, function* () {
            let query = 'SELECT * FROM models';
            const params = [];
            const conditions = [];
            if (type) {
                conditions.push('type = ?');
                params.push(type);
            }
            if (status) {
                conditions.push('status = ?');
                params.push(status);
            }
            if (conditions.length > 0) {
                query += ' WHERE ' + conditions.join(' AND ');
            }
            query += ' ORDER BY updated_at DESC';
            const [rows] = yield db_1.default.execute(query, params);
            return rows.map(row => (Object.assign(Object.assign({}, row), { config: typeof row.config === 'string' ? JSON.parse(row.config) : row.config })));
        });
    }
    // 通过ID获取模型
    findById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const [rows] = yield db_1.default.execute('SELECT * FROM models WHERE id = ?', [id]);
            const models = rows;
            if (models.length === 0)
                return null;
            const model = models[0];
            return Object.assign(Object.assign({}, model), { config: typeof model.config === 'string' ? JSON.parse(model.config) : model.config });
        });
    }
    // 获取活跃模型（按类型）
    findActiveByType(type) {
        return __awaiter(this, void 0, void 0, function* () {
            const [rows] = yield db_1.default.execute('SELECT * FROM models WHERE type = ? AND status = ? LIMIT 1', [type, 'active']);
            const models = rows;
            if (models.length === 0)
                return null;
            const model = models[0];
            return Object.assign(Object.assign({}, model), { config: typeof model.config === 'string' ? JSON.parse(model.config) : model.config });
        });
    }
    // 创建模型
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const id = (0, uuid_1.v4)();
            const query = `
      INSERT INTO models (id, name, type, description, version, status, config)
      VALUES (?, ?, ?, ?, ?, 'standby', ?)
    `;
            yield db_1.default.execute(query, [
                id,
                data.name,
                data.type,
                data.description || null,
                data.version,
                data.config ? JSON.stringify(data.config) : null
            ]);
            return id;
        });
    }
    // 更新模型
    update(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const fields = [];
            const params = [];
            if (data.name !== undefined) {
                fields.push('name = ?');
                params.push(data.name);
            }
            if (data.description !== undefined) {
                fields.push('description = ?');
                params.push(data.description);
            }
            if (data.version !== undefined) {
                fields.push('version = ?');
                params.push(data.version);
            }
            if (data.status !== undefined) {
                fields.push('status = ?');
                params.push(data.status);
            }
            if (data.accuracy !== undefined) {
                fields.push('accuracy = ?');
                params.push(data.accuracy);
            }
            if (data.precision_score !== undefined) {
                fields.push('precision_score = ?');
                params.push(data.precision_score);
            }
            if (data.recall_score !== undefined) {
                fields.push('recall_score = ?');
                params.push(data.recall_score);
            }
            if (data.f1_score !== undefined) {
                fields.push('f1_score = ?');
                params.push(data.f1_score);
            }
            if (data.training_samples !== undefined) {
                fields.push('training_samples = ?');
                params.push(data.training_samples);
            }
            if (data.features !== undefined) {
                fields.push('features = ?');
                params.push(data.features);
            }
            if (data.inference_time_ms !== undefined) {
                fields.push('inference_time_ms = ?');
                params.push(data.inference_time_ms);
            }
            if (data.config !== undefined) {
                fields.push('config = ?');
                params.push(JSON.stringify(data.config));
            }
            if (fields.length === 0)
                return false;
            params.push(id);
            const query = `UPDATE models SET ${fields.join(', ')} WHERE id = ?`;
            const [result] = yield db_1.default.execute(query, params);
            return result.affectedRows > 0;
        });
    }
    // 更新模型状态
    updateStatus(id, status) {
        return __awaiter(this, void 0, void 0, function* () {
            // 如果激活模型，先将同类型的其他模型设为standby
            if (status === 'active') {
                const model = yield this.findById(id);
                if (model) {
                    yield db_1.default.execute('UPDATE models SET status = ? WHERE type = ? AND status = ?', ['standby', model.type, 'active']);
                }
            }
            const [result] = yield db_1.default.execute('UPDATE models SET status = ? WHERE id = ?', [status, id]);
            return result.affectedRows > 0;
        });
    }
    // 删除模型
    delete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db_1.default.execute('DELETE FROM models WHERE id = ?', [id]);
            return result.affectedRows > 0;
        });
    }
    // 获取模型版本列表
    getVersions(modelId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [rows] = yield db_1.default.execute('SELECT * FROM model_versions WHERE model_id = ? ORDER BY created_at DESC', [modelId]);
            return rows;
        });
    }
    // 创建模型版本
    createVersion(modelId, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const id = (0, uuid_1.v4)();
            const query = `
      INSERT INTO model_versions 
      (id, model_id, version, accuracy, precision_score, recall_score, f1_score, training_samples, training_duration, file_path, changelog)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
            yield db_1.default.execute(query, [
                id,
                modelId,
                data.version,
                data.accuracy || null,
                data.precision_score || null,
                data.recall_score || null,
                data.f1_score || null,
                data.training_samples || null,
                data.training_duration || null,
                data.file_path || null,
                data.changelog || null
            ]);
            return id;
        });
    }
    // 获取特征重要性
    getFeatureImportance(modelVersionId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [rows] = yield db_1.default.execute('SELECT * FROM feature_importance WHERE model_version_id = ? ORDER BY importance_rank ASC', [modelVersionId]);
            return rows;
        });
    }
    // 获取模型最新版本的特征重要性
    getLatestFeatureImportance(modelId) {
        return __awaiter(this, void 0, void 0, function* () {
            const versions = yield this.getVersions(modelId);
            if (versions.length === 0)
                return [];
            return this.getFeatureImportance(versions[0].id);
        });
    }
    // 创建特征重要性记录
    createFeatureImportance(modelVersionId, features) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      INSERT INTO feature_importance 
      (id, model_version_id, feature_name, importance, importance_rank, change_from_previous)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
            for (const feature of features) {
                yield db_1.default.execute(query, [
                    (0, uuid_1.v4)(),
                    modelVersionId,
                    feature.feature_name,
                    feature.importance,
                    feature.importance_rank,
                    feature.change_from_previous || 0
                ]);
            }
        });
    }
}
exports.default = new ModelModel();
