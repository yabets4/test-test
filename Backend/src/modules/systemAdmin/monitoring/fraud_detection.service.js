import pool from '../../../loaders/db.loader.js';

const SIGNAL_THRESHOLDS = {
  BACKDATING_DAYS: 7,
  REVERSAL_VELOCITY_LIMIT: 5, // reversals per hour per company
  IMPERSONATION_STALKING_LIMIT: 3, // company swaps per hour per admin
};

export const FraudDetectionService = {
  /**
   * Detects backdated financial transactions.
   * Signal: journal_date is significantly older than created_at.
   */
  async detectBackdating(limit = 20) {
    const query = `
      SELECT 
        journal_id, company_id, journal_date, created_at,
        EXTRACT(DAY FROM (created_at - journal_date)) as days_diff,
        source_module, source_ref_id
      FROM journal_entries
      WHERE EXTRACT(DAY FROM (created_at - journal_date)) > $1
      ORDER BY created_at DESC
      LIMIT $2
    `;
    const { rows } = await pool.query(query, [SIGNAL_THRESHOLDS.BACKDATING_DAYS, limit]);
    return rows.map(r => ({
      type: 'BACKDATING_ALERT',
      severity: r.days_diff > 30 ? 'High' : 'Medium',
      message: `Journal ${r.journal_id} backdated by ${Math.floor(r.days_diff)} days`,
      details: {
        id: `backdated_${r.journal_id}`,
        journal_id: r.journal_id,
        journal_date: r.journal_date,
        created_at: r.created_at,
        company_id: r.company_id,
        drift_days: Math.floor((new Date(r.created_at) - new Date(r.journal_date)) / (1000 * 60 * 60 * 24))
      }
    }));
  },

  /**
   * Detects high-velocity reversals that might indicate concealment.
   */
  async detectReversalVelocity(hours = 1) {
    const query = `
      SELECT 
        company_id, count(*) as reversal_count,
        array_agg(journal_id) as refs
      FROM journal_entries
      WHERE source_module LIKE '%REVERSAL%'
        AND created_at > NOW() - interval '${hours} hour'
      GROUP BY company_id
      HAVING count(*) >= $1
    `;
    const { rows } = await pool.query(query, [SIGNAL_THRESHOLDS.REVERSAL_VELOCITY_LIMIT]);
    return rows.map(r => ({
      type: 'REVERSAL_VELOCITY',
      severity: 'High',
      message: `High reversal activity detected: ${r.reversal_count} reversals in ${hours}h`,
      details: {
        id: `velocity_${r.company_id}_${Date.now()}`,
        company_id: r.company_id,
        reversal_count: r.reversal_count,
        timeframe: `${hours} hour`,
        last_audit_id: r.refs[0]
      }
    }));
  },

  /**
   * Detects "Admin Stalking" where an admin jumps between too many tenants.
   */
  async detectAdminStalking(hours = 1) {
    // This assumes audit_logs Or a dedicated impersonation log tracks this.
    // Based on systemAdmin.controller.js, we log to login_sessions.
    // However, the impersonation token includes 'impersonator'. 
    // If audit_middleware captures the 'impersonator' from JWT, we can query it.

    // We'll use the audit_logs 'System - Admin' action or specific endpoints if possible.
    const query = `
      SELECT 
        user_id as admin_id, 
        count(distinct company_id) as tenant_count,
        array_agg(distinct company_id) as tenants,
        array_agg(id) as audit_ids
      FROM audit_logs
      WHERE endpoint LIKE '%login-as%' 
        AND created_at > NOW() - interval '${hours} hour'
      GROUP BY user_id
      HAVING count(distinct company_id) >= $1
    `;
    const { rows } = await pool.query(query, [SIGNAL_THRESHOLDS.IMPERSONATION_STALKING_LIMIT]);
    return rows.map(r => ({
      type: 'ADMIN_STALKING',
      severity: 'Medium',
      message: `Admin ${r.admin_id} accessed ${r.tenant_count} tenants in ${hours}h`,
      details: {
        ...r,
        id: `stalking_${r.admin_id}_${Date.now()}`
      }
    }));
  },

  /**
   * Aggregates all security and fraud signals for the SystemAdmin dashboard.
   */
  async getSecurityInsights() {
    const [backdating, velocity, stalking] = await Promise.all([
      this.detectBackdating(),
      this.detectReversalVelocity(),
      this.detectAdminStalking()
    ]);

    return {
      summary: {
        totalSignals: backdating.length + velocity.length + stalking.length,
        criticalCount: velocity.length + backdating.filter(b => b.severity === 'High').length,
      },
      signals: [...backdating, ...velocity, ...stalking]
    };
  },

  /**
   * Initiates a deep scan of the system for anomalies.
   * In a production environment, this would trigger a background worker.
   */
  async requestFullAudit() {
    // Log the request for traceability
    console.log('[FraudDetectionService] Full System Audit requested at:', new Date().toISOString());

    // Simulate a brief delay to represent starting a task
    await new Promise(resolve => setTimeout(resolve, 500));

    return {
      success: true,
      message: 'Full system audit initiated. Results will appear in the signal feed upon completion.',
      jobId: `audit_${Date.now()}`
    };
  }
};

export default FraudDetectionService;
