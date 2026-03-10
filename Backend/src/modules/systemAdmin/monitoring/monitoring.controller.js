import monitoringService from './monitoring.service.js';
import fraudDetectionService from './fraud_detection.service.js';
import { ok } from '../../../utils/apiResponse.js';

export default {
  getLogs: async (req, res, next) => {
    try {
      const limit = parseInt(req.query.limit) || 50;
      const logs = await monitoringService.fetchLogs(limit);
      return ok(res, logs, 'Logs fetched successfully');
    } catch (e) {
      next(e);
    }
  },

  getSystemHealth: async (req, res, next) => {
    try {
      const data = await monitoringService.fetchSystemHealth();
      return ok(res, data, 'System health fetched successfully');
    } catch (e) {
      next(e);
    }
  },

  getSecurityEvents: async (req, res, next) => {
    try {
      const limit = parseInt(req.query.limit) || 50;
      const events = await monitoringService.fetchSecurityEvents(limit);
      return ok(res, events, 'Security events fetched successfully');
    } catch (e) {
      next(e);
    }
  },

  getSecurityStats: async (req, res, next) => {
    try {
      const stats = await monitoringService.getSecurityDashboardStats();
      return ok(res, stats, 'Security stats fetched successfully');
    } catch (e) {
      next(e);
    }
  },

  getSecurityInsights: async (req, res, next) => {
    try {
      const insights = await fraudDetectionService.getSecurityInsights();
      console.log(insights);
      
      return ok(res, insights, 'Security insights fetched successfully');
    } catch (e) {
      next(e);
    }
  },

  requestFullAudit: async (req, res, next) => {
    try {
      const result = await fraudDetectionService.requestFullAudit();
      console.log(result);
      
      return ok(res, result, 'Full security audit requested successfully');
    } catch (e) {
      next(e);
    }
  },
};