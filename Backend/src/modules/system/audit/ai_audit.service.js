import pool from '../../../loaders/db.loader.js';

export const AiAuditService = {
    // Ensure table exists
    async init() {
        await pool.query(`
      CREATE TABLE IF NOT EXISTS financial_ai_logs (
        id BIGSERIAL PRIMARY KEY,
        company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
        event_type VARCHAR(100) NOT NULL, 
        context_snapshot JSONB NOT NULL,
        recommendation_text TEXT NOT NULL,
        approved_by VARCHAR(50) NULL,
        status VARCHAR(20) DEFAULT 'Pending',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_financial_ai_logs_company ON financial_ai_logs(company_id);
      CREATE INDEX IF NOT EXISTS idx_financial_ai_logs_event_type ON financial_ai_logs(event_type);
    `);
    },

    async logRecommendation(companyId, eventType, contextSnapshot, recommendationText) {
        const res = await pool.query(
            `INSERT INTO financial_ai_logs (company_id, event_type, context_snapshot, recommendation_text)
       VALUES ($1, $2, $3, $4) RETURNING *`,
            [companyId, eventType, JSON.stringify(contextSnapshot), recommendationText]
        );
        return res.rows[0];
    },

    async updateLogStatus(companyId, logId, status, approvedBy) {
        const res = await pool.query(
            `UPDATE financial_ai_logs SET status = $3, approved_by = $4, updated_at = NOW() 
       WHERE company_id = $1 AND id = $2 RETURNING *`,
            [companyId, logId, status, approvedBy]
        );
        return res.rows[0];
    },

    async getLogs(companyId, { limit = 50, offset = 0 } = {}) {
        const res = await pool.query(
            `SELECT * FROM financial_ai_logs WHERE company_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
            [companyId, limit, offset]
        );
        return res.rows;
    }
};

export default AiAuditService;
