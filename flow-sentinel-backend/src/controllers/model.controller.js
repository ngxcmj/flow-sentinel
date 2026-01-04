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
exports.getModelPerformance = exports.deleteModel = exports.deactivateModel = exports.activateModel = exports.getFeatureImportance = exports.getModelVersions = exports.getModelById = exports.getModels = void 0;
const model_service_1 = __importDefault(require("../services/model.service"));
// 获取模型列表
const getModels = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const type = req.query.type;
        const status = req.query.status;
        const models = yield model_service_1.default.getModels(type, status);
        return res.status(200).json(models.map(model => ({
            id: model.id,
            name: model.name,
            type: model.type,
            description: model.description,
            version: model.version,
            status: model.status,
            accuracy: Number(model.accuracy),
            precision: Number(model.precision_score),
            recall: Number(model.recall_score),
            f1Score: Number(model.f1_score),
            trainingSamples: model.training_samples,
            features: model.features,
            inferenceTimeMs: Number(model.inference_time_ms),
            createdAt: model.created_at,
            updatedAt: model.updated_at
        })));
    }
    catch (error) {
        console.error('获取模型列表错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getModels = getModels;
// 获取模型详情
const getModelById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { id } = req.params;
        const includeVersions = req.query.versions !== 'false';
        const includeFeatures = req.query.features !== 'false';
        const model = yield model_service_1.default.getModelById(id, includeVersions, includeFeatures);
        if (!model) {
            return res.status(404).json({ message: '模型不存在' });
        }
        return res.status(200).json({
            id: model.id,
            name: model.name,
            type: model.type,
            description: model.description,
            version: model.version,
            status: model.status,
            filePath: model.file_path,
            config: model.config,
            accuracy: Number(model.accuracy),
            precision: Number(model.precision_score),
            recall: Number(model.recall_score),
            f1Score: Number(model.f1_score),
            trainingSamples: model.training_samples,
            features: model.features,
            inferenceTimeMs: Number(model.inference_time_ms),
            createdAt: model.created_at,
            updatedAt: model.updated_at,
            versions: (_a = model.versions) === null || _a === void 0 ? void 0 : _a.map(v => ({
                id: v.id,
                version: v.version,
                accuracy: v.accuracy ? Number(v.accuracy) : null,
                precision: v.precision_score ? Number(v.precision_score) : null,
                recall: v.recall_score ? Number(v.recall_score) : null,
                f1Score: v.f1_score ? Number(v.f1_score) : null,
                trainingSamples: v.training_samples,
                trainingDuration: v.training_duration,
                changelog: v.changelog,
                createdAt: v.created_at
            })),
            featureImportance: (_b = model.feature_importance) === null || _b === void 0 ? void 0 : _b.map(f => ({
                name: f.feature_name,
                importance: Number(f.importance),
                rank: f.importance_rank,
                change: Number(f.change_from_previous)
            }))
        });
    }
    catch (error) {
        console.error('获取模型详情错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getModelById = getModelById;
// 获取模型版本历史
const getModelVersions = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const versions = yield model_service_1.default.getModelVersions(id);
        return res.status(200).json(versions.map(v => ({
            id: v.id,
            version: v.version,
            accuracy: v.accuracy ? Number(v.accuracy) : null,
            precision: v.precision_score ? Number(v.precision_score) : null,
            recall: v.recall_score ? Number(v.recall_score) : null,
            f1Score: v.f1_score ? Number(v.f1_score) : null,
            trainingSamples: v.training_samples,
            trainingDuration: v.training_duration,
            changelog: v.changelog,
            createdAt: v.created_at
        })));
    }
    catch (error) {
        console.error('获取模型版本错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getModelVersions = getModelVersions;
// 获取特征重要性
const getFeatureImportance = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const features = yield model_service_1.default.getFeatureImportance(id);
        return res.status(200).json(features.map(f => ({
            name: f.feature_name,
            importance: Number(f.importance),
            rank: f.importance_rank,
            change: Number(f.change_from_previous)
        })));
    }
    catch (error) {
        console.error('获取特征重要性错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getFeatureImportance = getFeatureImportance;
// 激活模型
const activateModel = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const result = yield model_service_1.default.activateModel(id);
        if (!result) {
            return res.status(404).json({ message: '模型不存在' });
        }
        return res.status(200).json({ message: '模型已激活' });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({ message: error.message });
        }
        console.error('激活模型错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.activateModel = activateModel;
// 停用模型
const deactivateModel = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const result = yield model_service_1.default.deactivateModel(id);
        if (!result) {
            return res.status(404).json({ message: '模型不存在' });
        }
        return res.status(200).json({ message: '模型已停用' });
    }
    catch (error) {
        console.error('停用模型错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.deactivateModel = deactivateModel;
// 删除模型
const deleteModel = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const result = yield model_service_1.default.deleteModel(id);
        if (!result) {
            return res.status(404).json({ message: '模型不存在' });
        }
        return res.status(200).json({ message: '模型已删除' });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({ message: error.message });
        }
        console.error('删除模型错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.deleteModel = deleteModel;
// 获取模型性能指标
const getModelPerformance = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const modelId = req.query.modelId;
        const performance = yield model_service_1.default.getModelPerformance(modelId);
        return res.status(200).json(performance);
    }
    catch (error) {
        console.error('获取模型性能错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getModelPerformance = getModelPerformance;
