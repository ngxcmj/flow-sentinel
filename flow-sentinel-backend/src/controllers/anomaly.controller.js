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
exports.handleAnomaly = exports.getAnomalyDetail = exports.getAnomalies = exports.getDetectionStatus = exports.getModelPerformance = exports.getAnomalyTypes = exports.getHourlyDetections = exports.getStatistics = void 0;
const anomaly_model_1 = __importDefault(require("../models/anomaly.model"));
const helpers_1 = require("../utils/helpers");
const model_service_1 = __importDefault(require("../services/model.service"));
const inference_service_1 = __importDefault(require("../services/inference.service"));
const getStatistics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // 在实际应用中，这里应该根据timeRange参数查询不同时间范围的统计数据
        const timeRange = req.query.timeRange;
        // 返回模拟数据
        return res.status(200).json({
            totalDetected: 5842,
            totalBlocked: 4321,
            totalAllowed: 1521,
            highRiskCount: 1245,
            mediumRiskCount: 2356,
            lowRiskCount: 2241,
            timeRange: timeRange || 'all'
        });
    }
    catch (error) {
        console.error('获取统计数据错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getStatistics = getStatistics;
const getHourlyDetections = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const hourlyData = yield anomaly_model_1.default.getHourlyDetections();
        return res.status(200).json(hourlyData);
    }
    catch (error) {
        console.error('获取小时检测数据错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getHourlyDetections = getHourlyDetections;
const getAnomalyTypes = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const types = yield anomaly_model_1.default.getAnomalyTypes();
        return res.status(200).json(types);
    }
    catch (error) {
        console.error('获取异常类型数据错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getAnomalyTypes = getAnomalyTypes;
const getModelPerformance = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // 使用真实的模型服务获取性能指标
        const performance = yield model_service_1.default.getModelPerformance();
        return res.status(200).json(performance);
    }
    catch (error) {
        console.error('获取模型性能数据错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getModelPerformance = getModelPerformance;
const getDetectionStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // 使用真实的推理服务获取检测状态
        const status = yield inference_service_1.default.getDetectionStatus();
        return res.status(200).json(status);
    }
    catch (error) {
        console.error('获取检测状态数据错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getDetectionStatus = getDetectionStatus;
const getAnomalies = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const page = parseInt(req.query.page) || 0;
        const size = parseInt(req.query.size) || 10;
        const status = req.query.status;
        const type = req.query.type;
        const startDate = req.query.startDate;
        const endDate = req.query.endDate;
        const { anomalies, total } = yield anomaly_model_1.default.findAll(page, size, status, type, startDate, endDate);
        const pagination = (0, helpers_1.getPagination)(page, size, total);
        return res.status(200).json(Object.assign({ content: anomalies }, pagination));
    }
    catch (error) {
        console.error('获取异常列表错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getAnomalies = getAnomalies;
const getAnomalyDetail = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        const anomaly = yield anomaly_model_1.default.findById(id);
        if (!anomaly) {
            return res.status(404).json({ message: '异常记录不存在' });
        }
        return res.status(200).json(anomaly);
    }
    catch (error) {
        console.error('获取异常详情错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.getAnomalyDetail = getAnomalyDetail;
const handleAnomaly = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            return res.status(401).json({ message: '未认证' });
        }
        const id = req.params.id;
        const action = req.params.action;
        const notes = req.body.notes;
        // 验证操作类型
        if (!['handle', 'ignore', 'reopen'].includes(action)) {
            return res.status(400).json({ message: '无效的操作类型' });
        }
        // 获取对应的状态
        let status;
        switch (action) {
            case 'handle':
                status = 'handled';
                break;
            case 'ignore':
                status = 'ignored';
                break;
            case 'reopen':
                status = 'pending';
                break;
            default:
                status = 'pending';
        }
        const result = yield anomaly_model_1.default.handleAnomaly(id, {
            status,
            handled_by: req.user.userId,
            notes
        });
        if (!result) {
            return res.status(404).json({ message: '异常记录不存在' });
        }
        return res.status(200).json({ message: '操作成功' });
    }
    catch (error) {
        console.error('处理异常错误:', error);
        return res.status(500).json({ message: '服务器错误' });
    }
});
exports.handleAnomaly = handleAnomaly;
