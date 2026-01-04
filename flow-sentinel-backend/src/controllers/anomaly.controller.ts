import { Request, Response } from 'express';
import AnomalyModel from '../models/anomaly.model';
import { getPagination } from '../utils/helpers';
import ModelService from '../services/model.service';
import InferenceService from '../services/inference.service';

export const getStatistics = async (req: Request, res: Response) => {
  try {
    // 在实际应用中，这里应该根据timeRange参数查询不同时间范围的统计数据
    const timeRange = req.query.timeRange as string;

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
  } catch (error) {
    console.error('获取统计数据错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const getHourlyDetections = async (req: Request, res: Response) => {
  try {
    const hourlyData = await AnomalyModel.getHourlyDetections();
    return res.status(200).json(hourlyData);
  } catch (error) {
    console.error('获取小时检测数据错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const getAnomalyTypes = async (req: Request, res: Response) => {
  try {
    const types = await AnomalyModel.getAnomalyTypes();
    return res.status(200).json(types);
  } catch (error) {
    console.error('获取异常类型数据错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const getModelPerformance = async (req: Request, res: Response) => {
  try {
    // 使用真实的模型服务获取性能指标
    const performance = await ModelService.getModelPerformance();
    return res.status(200).json(performance);
  } catch (error) {
    console.error('获取模型性能数据错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const getDetectionStatus = async (req: Request, res: Response) => {
  try {
    // 使用真实的推理服务获取检测状态
    const status = await InferenceService.getDetectionStatus();
    return res.status(200).json(status);
  } catch (error) {
    console.error('获取检测状态数据错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const getAnomalies = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 0;
    const size = parseInt(req.query.size as string) || 10;
    const status = req.query.status as string;
    const type = req.query.type as string;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;

    const { anomalies, total } = await AnomalyModel.findAll(
      page,
      size,
      status,
      type,
      startDate,
      endDate
    );

    const pagination = getPagination(page, size, total);

    return res.status(200).json({
      content: anomalies,
      ...pagination
    });
  } catch (error) {
    console.error('获取异常列表错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const getAnomalyDetail = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    const anomaly = await AnomalyModel.findById(id);
    if (!anomaly) {
      return res.status(404).json({ message: '异常记录不存在' });
    }

    return res.status(200).json(anomaly);
  } catch (error) {
    console.error('获取异常详情错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
};

export const handleAnomaly = async (req: Request, res: Response) => {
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
    let status: 'pending' | 'handled' | 'ignored';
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

    const result = await AnomalyModel.handleAnomaly(id, {
      status,
      handled_by: req.user.userId,
      notes
    });

    if (!result) {
      return res.status(404).json({ message: '异常记录不存在' });
    }

    return res.status(200).json({ message: '操作成功' });
  } catch (error) {
    console.error('处理异常错误:', error);
    return res.status(500).json({ message: '服务器错误' });
  }
}; 