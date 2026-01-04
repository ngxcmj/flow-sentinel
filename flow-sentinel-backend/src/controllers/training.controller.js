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
exports.getModelTrainingHistory = exports.cancelTrainingJob = exports.getTrainingProgress = exports.getTrainingJob = exports.getTrainingJobs = exports.createTrainingJob = void 0;
const training_service_1 = __importDefault(require("../services/training.service"));
// 创建训练任务
const createTrainingJob = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id: modelId } = req.params;
        const config = req.body;
        const createdBy = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
        const jobId = yield training_service_1.default.createTrainingJob(modelId, config, createdBy);
        return res.status(201).json({
            message: '训练任务已创建',
            jobId,
            status: 'pending'
        });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({ message: error.message });
        }
        console.error('创建训练任务错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.createTrainingJob = createTrainingJob;
// 获取训练任务列表
const getTrainingJobs = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const page = parseInt(req.query.page) || 0;
        const size = parseInt(req.query.size) || 10;
        const status = req.query.status;
        const result = yield training_service_1.default.getTrainingJobs(page, size, status);
        return res.status(200).json({
            content: result.jobs.map(job => ({
                id: job.id,
                modelId: job.model_id,
                modelName: job.model_name,
                modelType: job.model_type,
                status: job.status,
                progress: job.progress,
                currentEpoch: job.current_epoch,
                totalEpochs: job.total_epochs,
                currentLoss: job.current_loss ? Number(job.current_loss) : null,
                bestAccuracy: job.best_accuracy ? Number(job.best_accuracy) : null,
                startedAt: job.started_at,
                completedAt: job.completed_at,
                errorMessage: job.error_message,
                createdAt: job.created_at
            })),
            total: result.total,
            page,
            size
        });
    }
    catch (error) {
        console.error('获取训练任务列表错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getTrainingJobs = getTrainingJobs;
// 获取训练任务详情
const getTrainingJob = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { jobId } = req.params;
        const job = yield training_service_1.default.getTrainingJob(jobId);
        if (!job) {
            return res.status(404).json({ message: '训练任务不存在' });
        }
        return res.status(200).json({
            id: job.id,
            modelId: job.model_id,
            modelName: job.model_name,
            modelType: job.model_type,
            status: job.status,
            config: job.config,
            progress: job.progress,
            currentEpoch: job.current_epoch,
            totalEpochs: job.total_epochs,
            currentLoss: job.current_loss ? Number(job.current_loss) : null,
            bestAccuracy: job.best_accuracy ? Number(job.best_accuracy) : null,
            startedAt: job.started_at,
            completedAt: job.completed_at,
            errorMessage: job.error_message,
            createdBy: job.created_by,
            createdAt: job.created_at
        });
    }
    catch (error) {
        console.error('获取训练任务详情错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getTrainingJob = getTrainingJob;
// 获取训练进度
const getTrainingProgress = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { jobId } = req.params;
        const progress = yield training_service_1.default.getTrainingProgress(jobId);
        if (!progress) {
            return res.status(404).json({ message: '训练任务不存在' });
        }
        return res.status(200).json(progress);
    }
    catch (error) {
        console.error('获取训练进度错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getTrainingProgress = getTrainingProgress;
// 取消训练任务
const cancelTrainingJob = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { jobId } = req.params;
        const result = yield training_service_1.default.cancelTrainingJob(jobId);
        if (!result) {
            return res.status(400).json({ message: '无法取消该训练任务' });
        }
        return res.status(200).json({ message: '训练任务已取消' });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({ message: error.message });
        }
        console.error('取消训练任务错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.cancelTrainingJob = cancelTrainingJob;
// 获取模型的训练历史
const getModelTrainingHistory = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id: modelId } = req.params;
        const jobs = yield training_service_1.default.getTrainingJobsByModel(modelId);
        return res.status(200).json(jobs.map(job => ({
            id: job.id,
            status: job.status,
            progress: job.progress,
            currentEpoch: job.current_epoch,
            totalEpochs: job.total_epochs,
            bestAccuracy: job.best_accuracy ? Number(job.best_accuracy) : null,
            startedAt: job.started_at,
            completedAt: job.completed_at,
            createdAt: job.created_at
        })));
    }
    catch (error) {
        console.error('获取模型训练历史错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getModelTrainingHistory = getModelTrainingHistory;
