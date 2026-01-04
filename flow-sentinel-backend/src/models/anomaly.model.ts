import pool from '../config/db';
import { v4 as uuidv4 } from 'uuid';

export interface Anomaly {
  id: string;
  traffic_id?: string;
  detected_at: Date;
  type: string;
  confidence: number;
  status: 'pending' | 'handled' | 'ignored';
  handled_by?: string;
  handled_at?: Date;
  notes?: string;
}

export interface AnomalyCreate {
  traffic_id?: string;
  type: string;
  confidence: number;
}

export interface AnomalyUpdate {
  status: 'pending' | 'handled' | 'ignored';
  handled_by?: string;
  notes?: string;
}

export interface HourlyDetection {
  hour: string;
  detected: number;
  blocked: number;
  allowed: number;
}

export interface AnomalyType {
  name: string;
  value: number;
  color: string;
}

export interface ModelPerformance {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
}

export interface DetectionStatus {
  todayBlocked: number;
  pendingReview: number;
  modelLastUpdate: string;
  modelVersion: string;
}

class AnomalyModel {
  // 创建异常记录
  async create(anomalyData: AnomalyCreate): Promise<string> {
    const id = uuidv4();
    
    const query = `
      INSERT INTO anomalies (id, traffic_id, detected_at, type, confidence, status)
      VALUES (?, ?, CURRENT_TIMESTAMP, ?, ?, 'pending')
    `;
    
    await pool.execute(query, [
      id,
      anomalyData.traffic_id || null,
      anomalyData.type,
      anomalyData.confidence
    ]);
    
    return id;
  }
  
  // 通过ID查找异常
  async findById(id: string): Promise<Anomaly | null> {
    const [rows] = await pool.execute('SELECT * FROM anomalies WHERE id = ?', [id]);
    const anomalies = rows as Anomaly[];
    return anomalies.length > 0 ? anomalies[0] : null;
  }
  
  // 获取异常列表（分页）
  async findAll(page: number = 0, size: number = 10, status?: string, type?: string, startDate?: string, endDate?: string): Promise<{anomalies: Anomaly[], total: number}> {
    let query = 'SELECT * FROM anomalies';
    let countQuery = 'SELECT COUNT(*) as total FROM anomalies';
    const params: any[] = [];
    const countParams: any[] = [];
    
    // 构建WHERE条件
    const conditions: string[] = [];
    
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
    const [rows] = await pool.execute(query, params);
    const [countRows] = await pool.execute(countQuery, countParams);
    
    const anomalies = rows as Anomaly[];
    const total = (countRows as any[])[0].total;
    
    return { anomalies, total };
  }
  
  // 处理异常
  async handleAnomaly(id: string, anomalyData: AnomalyUpdate): Promise<boolean> {
    const anomaly = await this.findById(id);
    if (!anomaly) return false;
    
    const query = `
      UPDATE anomalies 
      SET status = ?, handled_by = ?, handled_at = CURRENT_TIMESTAMP, notes = ?
      WHERE id = ?
    `;
    
    const [result] = await pool.execute(query, [
      anomalyData.status,
      anomalyData.handled_by || null,
      anomalyData.notes || null,
      id
    ]);
    
    return (result as any).affectedRows > 0;
  }
  
  // 获取异常类型分布
  async getAnomalyTypes(): Promise<AnomalyType[]> {
    // 在实际应用中，这里应该从数据库中查询
    // 这里为了演示，返回模拟数据
    const types: AnomalyType[] = [
      { name: 'SQL注入', value: 35, color: '#ef4444' },
      { name: 'XSS攻击', value: 28, color: '#f97316' },
      { name: '暴力破解', value: 22, color: '#eab308' },
      { name: 'DDoS', value: 12, color: '#3b82f6' },
      { name: '其他', value: 3, color: '#6b7280' }
    ];
    
    return types;
  }
  
  // 获取24小时检测统计
  async getHourlyDetections(): Promise<HourlyDetection[]> {
    // 在实际应用中，这里应该从数据库中查询
    // 这里为了演示，返回模拟数据
    const hours: HourlyDetection[] = [];
    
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
  }
  
  // 获取模型性能指标
  async getModelPerformance(): Promise<ModelPerformance> {
    // 在实际应用中，这里应该从数据库中查询最新模型的性能指标
    // 这里为了演示，返回模拟数据
    return {
      accuracy: 96.8,
      precision: 94.2,
      recall: 98.1,
      f1Score: 96.1
    };
  }
  
  // 获取实时检测状态
  async getDetectionStatus(): Promise<DetectionStatus> {
    // 在实际应用中，这里应该从数据库中查询
    // 这里为了演示，返回模拟数据
    return {
      todayBlocked: 1247,
      pendingReview: 23,
      modelLastUpdate: '2小时前',
      modelVersion: 'v2.1.3'
    };
  }
}

export default new AnomalyModel(); 