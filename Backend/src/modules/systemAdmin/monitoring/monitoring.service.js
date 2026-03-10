import * as monitoringModel from './monitoring.model.js';
import si from 'systeminformation';

const RISK_WEIGHTS = {
  FAILED_LOGIN: 10,
  BRUTE_FORCE: 40,
  SUSPICIOUS_IP: 20,
  CROSS_TENANT_ATTEMPT: 60,
  SENSITIVE_DATA_SCAN: 50
};

const monitoringService = {
  fetchSystemHealth: async () => {
    const cpu = await si.currentLoad(); // CurrentLoadData type
    return {
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      cpuLoad: [
        cpu.avgLoad ?? 0,       // 1-min average load
        cpu.currentLoad ?? 0,   // total current load %
        cpu.currentLoadUser ?? 0, // user CPU %
      ],
      timestamp: new Date().toISOString(),
    };
  },

  fetchLogs: async (limit = 50) => {
    try {
      return await monitoringModel.fetchLogs(limit);
    } catch (err) {
      throw new Error('Failed to fetch logs: ' + err.message);
    }
  },

  fetchSecurityEvents: async (limit = 50) => {
    try {
      return await monitoringModel.fetchSecurityEvents(limit);
    } catch (err) {
      throw new Error('Failed to fetch security events: ' + err.message);
    }
  },

  getSecurityDashboardStats: async () => {
    try {
      const topActors = await monitoringModel.getTopRiskyActors(5);
      const recentEvents = await monitoringModel.fetchSecurityEvents(10);

      // Heuristic stats
      const totalRisk = topActors.reduce((sum, a) => sum + (a.risk_score || 0), 0);
      const flaggedCount = topActors.filter(a => a.status === 'Flagged').length;

      return {
        topActors,
        recentEvents,
        summary: {
          threatLevel: totalRisk > 100 ? 'High' : (totalRisk > 50 ? 'Medium' : 'Low'),
          activeThreats: recentEvents.filter(e => e.level === 'security').length,
          flaggedEntities: flaggedCount,
          systemIntegrity: 'Optimal'
        }
      };
    } catch (err) {
      throw new Error('Failed to fetch security stats: ' + err.message);
    }
  },

  evaluateRiskScore: async (companyId, userId, eventType, metadata = {}) => {
    try {
      const increment = RISK_WEIGHTS[eventType] || 5;

      const updatedScore = await monitoringModel.upsertRiskScore({
        company_id: companyId,
        user_id: userId,
        increment,
        metadata: { [new Date().toISOString()]: { type: eventType, ...metadata } }
      });

      // Simple threshold: if score > 80, flag it
      if (updatedScore.risk_score > 80 && updatedScore.status === 'Safe') {
        await monitoringModel.upsertRiskScore({
          company_id: companyId,
          user_id: userId,
          increment: 0,
          status: 'Flagged'
        });

        await monitoringService.logToDB('security', `Critical Risk Threshold reached for ${userId || companyId}`, {
          type: 'security_alert',
          severity: 'high',
          score: updatedScore.risk_score
        });
      }

      return updatedScore;
    } catch (err) {
      console.error('Risk evaluation failed:', err);
      return null;
    }
  },

  logToDB: async (level, message, context = {}) => {
    try {
      // Ensure context is stringified if DB expects JSON/text
      const logEntry = {
        level,
        message,
        context: JSON.stringify(context),
        timestamp: new Date().toISOString(),
      };

      // If it's a security event, trigger risk evaluation if identifiers are present
      if (level === 'security' && context.type) {
        const companyId = context.company_id || context.companyId;
        const userId = context.user_id || context.userId;
        if (companyId || userId) {
          // Fire and forget evaluation to not slow down logging
          monitoringService.evaluateRiskScore(companyId, userId, context.type, context).catch(console.error);
        }
      }

      return await monitoringModel.insertLog(logEntry);
    } catch (err) {
      console.error('Failed to log to DB:', err);
      // don't throw to prevent crashing if logging fails
      return null;
    }
  },
};

export default monitoringService;
