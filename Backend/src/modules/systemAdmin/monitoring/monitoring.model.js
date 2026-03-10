import pool from '../../../loaders/db.loader.js';

export const insertLog = async ({ level, message, context = {} }) => {
  const query = `
    INSERT INTO system_logs (level, message, context)
    VALUES ($1, $2, $3)
    RETURNING *;
  `;
  const values = [level, message, context];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

export const fetchLogs = async (limit = 50) => {
  const query = `
    SELECT id, timestamp, level, message, context
    FROM system_logs
    ORDER BY timestamp DESC
    LIMIT $1;
  `;
  const { rows } = await pool.query(query, [limit]);
  return rows;
};

export const fetchSecurityEvents = async (limit = 50) => {
  const query = `
    SELECT id, timestamp, level, message, context
    FROM system_logs
    WHERE level = 'security' OR (context->>'type' = 'security')
    ORDER BY timestamp DESC
    LIMIT $1;
  `;
  const { rows } = await pool.query(query, [limit]);
  return rows;
};

export const upsertRiskScore = async ({ company_id, user_id, increment, status, metadata }) => {
  const query = `
    INSERT INTO security_risk_scores (company_id, user_id, risk_score, status, metadata, last_incident_at)
    VALUES ($1, $2, $3, $4, $5, NOW())
    ON CONFLICT (user_id, company_id) 
    DO UPDATE SET 
      risk_score = security_risk_scores.risk_score + EXCLUDED.risk_score,
      status = COALESCE(EXCLUDED.status, security_risk_scores.status),
      metadata = security_risk_scores.metadata || EXCLUDED.metadata,
      last_incident_at = NOW(),
      updated_at = NOW()
    RETURNING *;
  `;
  const values = [company_id, user_id, increment, status, metadata];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

export const getTopRiskyActors = async (limit = 5) => {
  const query = `
    SELECT s.*, cp.company_name
    FROM security_risk_scores s
    LEFT JOIN company_profiles cp ON s.company_id = cp.company_id
    ORDER BY s.risk_score DESC
    LIMIT $1;
  `;
  const { rows } = await pool.query(query, [limit]);
  return rows;
};
