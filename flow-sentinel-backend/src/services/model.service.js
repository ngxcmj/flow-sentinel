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
const model_model_1 = __importDefault(require("../models/model.model"));
class ModelService {
    // 获取所有模型
    getModels(type, status) {
        return __awaiter(this, void 0, void 0, function* () {
            return model_model_1.default.findAll(type, status);
        });
    }
    // 获取模型详情（包含版本和特征重要性）
    getModelById(id_1) {
        return __awaiter(this, arguments, void 0, function* (id, includeVersions = true, includeFeatures = true) {
            const model = yield model_model_1.default.findById(id);
            if (!model)
                return null;
            const detail = Object.assign({}, model);
            if (includeVersions) {
                detail.versions = yield model_model_1.default.getVersions(id);
            }
            if (includeFeatures) {
                detail.feature_importance = yield model_model_1.default.getLatestFeatureImportance(id);
            }
            return detail;
        });
    }
    // 获取活跃模型（按类型）
    getActiveModel(type) {
        return __awaiter(this, void 0, void 0, function* () {
            return model_model_1.default.findActiveByType(type);
        });
    }
    // 获取所有活跃模型
    getAllActiveModels() {
        return __awaiter(this, void 0, void 0, function* () {
            return model_model_1.default.findAll(undefined, 'active');
        });
    }
    // 创建模型
    createModel(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return model_model_1.default.create(data);
        });
    }
    // 更新模型
    updateModel(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return model_model_1.default.update(id, data);
        });
    }
    // 激活模型
    activateModel(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const model = yield model_model_1.default.findById(id);
            if (!model)
                return false;
            // 不能激活正在训练的模型
            if (model.status === 'training') {
                throw new Error('无法激活正在训练中的模型');
            }
            return model_model_1.default.updateStatus(id, 'active');
        });
    }
    // 停用模型
    deactivateModel(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return model_model_1.default.updateStatus(id, 'standby');
        });
    }
    // 归档模型
    archiveModel(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return model_model_1.default.updateStatus(id, 'archived');
        });
    }
    // 删除模型
    deleteModel(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const model = yield model_model_1.default.findById(id);
            if (!model)
                return false;
            // 不能删除活跃模型
            if (model.status === 'active') {
                throw new Error('无法删除活跃模型，请先停用');
            }
            // 不能删除正在训练的模型
            if (model.status === 'training') {
                throw new Error('无法删除正在训练中的模型');
            }
            return model_model_1.default.delete(id);
        });
    }
    // 获取模型版本历史
    getModelVersions(modelId) {
        return __awaiter(this, void 0, void 0, function* () {
            return model_model_1.default.getVersions(modelId);
        });
    }
    // 获取特征重要性
    getFeatureImportance(modelId) {
        return __awaiter(this, void 0, void 0, function* () {
            return model_model_1.default.getLatestFeatureImportance(modelId);
        });
    }
    // 获取模型性能指标
    getModelPerformance(modelId) {
        return __awaiter(this, void 0, void 0, function* () {
            // 如果指定了模型ID，返回该模型的性能
            if (modelId) {
                const model = yield model_model_1.default.findById(modelId);
                if (model) {
                    return {
                        accuracy: Number(model.accuracy),
                        precision: Number(model.precision_score),
                        recall: Number(model.recall_score),
                        f1Score: Number(model.f1_score)
                    };
                }
            }
            // 否则返回集成模型或最佳活跃模型的性能
            const ensembleModel = yield model_model_1.default.findActiveByType('ensemble');
            if (ensembleModel) {
                return {
                    accuracy: Number(ensembleModel.accuracy),
                    precision: Number(ensembleModel.precision_score),
                    recall: Number(ensembleModel.recall_score),
                    f1Score: Number(ensembleModel.f1_score)
                };
            }
            // 获取所有活跃模型，计算平均值
            const activeModels = yield this.getAllActiveModels();
            if (activeModels.length === 0) {
                return { accuracy: 0, precision: 0, recall: 0, f1Score: 0 };
            }
            const sum = activeModels.reduce((acc, model) => ({
                accuracy: acc.accuracy + Number(model.accuracy),
                precision: acc.precision + Number(model.precision_score),
                recall: acc.recall + Number(model.recall_score),
                f1Score: acc.f1Score + Number(model.f1_score)
            }), { accuracy: 0, precision: 0, recall: 0, f1Score: 0 });
            return {
                accuracy: sum.accuracy / activeModels.length,
                precision: sum.precision / activeModels.length,
                recall: sum.recall / activeModels.length,
                f1Score: sum.f1Score / activeModels.length
            };
        });
    }
    // 更新模型训练后的性能指标
    updateModelMetrics(id, metrics) {
        return __awaiter(this, void 0, void 0, function* () {
            return model_model_1.default.update(id, metrics);
        });
    }
    // 创建新版本
    createModelVersion(modelId, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return model_model_1.default.createVersion(modelId, data);
        });
    }
    // 保存特征重要性
    saveFeatureImportance(modelVersionId, features) {
        return __awaiter(this, void 0, void 0, function* () {
            return model_model_1.default.createFeatureImportance(modelVersionId, features);
        });
    }
}
exports.default = new ModelService();
