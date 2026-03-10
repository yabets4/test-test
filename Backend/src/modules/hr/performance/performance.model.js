import pool from '../../../loaders/db.loader.js';
import { v4 as uuidv4 } from 'uuid';

export const PerformanceModel = {
  // --- Reviews & Metrics ---
  async createReview(companyId, data) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const review_id = data.review_id || `PR-${uuidv4()}`;

      const { rows } = await client.query(
        `INSERT INTO performance_reviews (
          company_id, review_id, employee_id, employee_name, reviewer_id, reviewer_name, review_date, period_start, period_end,
          overall_rating, overall_comments, summary, details
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
        [
          companyId, review_id, data.employee_id, data.employee_name, data.reviewer_id, data.reviewer_name,
          data.review_date || new Date(), data.period_start, data.period_end,
          data.overall_rating, data.overall_comments, data.summary, data.details
        ]
      );
      const review = rows[0];

      // Normalized Metrics
      if (Array.isArray(data.metrics)) {
        for (const m of data.metrics) {
          await client.query(
            `INSERT INTO performance_review_metrics (company_id, review_id, metric_key, score, comments)
             VALUES ($1, $2, $3, $4, $5)`,
            [companyId, review_id, m.key, m.score, m.comments]
          );
        }
      }

      await client.query('COMMIT');
      return review;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async getReview(companyId, reviewId) {
    const { rows } = await pool.query(
      `SELECT r.*, 
        (SELECT json_agg(m) FROM performance_review_metrics m WHERE m.review_id = r.review_id) as metrics
       FROM performance_reviews r
       WHERE r.company_id = $1 AND r.review_id = $2`,
      [companyId, reviewId]
    );
    return rows[0] || null;
  },

  // --- Promotion Recommendations ---
  async createPromotionRecommendation(companyId, data) {
    // Snapshotting logic
    const { rows: levelRows } = await pool.query(
      `SELECT level_name, promotion_condition, min_salary FROM job_levels WHERE company_id = $1 AND level_id = $2`,
      [companyId, data.suggested_job_level_id]
    );
    if (levelRows.length === 0) throw new Error('Job level not found');
    const level = levelRows[0];

    const { rows } = await pool.query(
      `INSERT INTO promotion_recommendations (
        company_id, employee_id, suggested_job_level_id, based_on_review_id, 
        promotion_condition_snapshot, tenure_requirement_snapshot
      ) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        companyId, data.employee_id, data.suggested_job_level_id, data.based_on_review_id,
        level.promotion_condition || 'N/A', `Minimum Salary Snapshot: ${level.min_salary}`
      ]
    );
    return rows[0];
  },

  async rejectRecommendation(companyId, id, data) {
    // DB Trigger ensures rejection_reason and rejected_by are present
    const { rows } = await pool.query(
      `UPDATE promotion_recommendations SET 
       status = 'rejected', 
       rejection_reason = $1, 
       rejected_by = $2, 
       rejected_at = NOW()
       WHERE company_id = $3 AND id = $4 RETURNING *`,
      [data.rejection_reason, data.rejected_by, companyId, id]
    );
    return rows[0];
  },

  async approveRecommendation(companyId, id) {
    const { rows } = await pool.query(
      `UPDATE promotion_recommendations SET status = 'approved' WHERE company_id = $1 AND id = $2 RETURNING *`,
      [companyId, id]
    );
    return rows[0];
  },

  async listRecommendations(companyId, employeeId = null) {
    let q = `SELECT pr.*, e.name as employee_name, jl.level_name as suggested_level_name
               FROM promotion_recommendations pr
               JOIN employees e ON pr.employee_id = e.employee_id AND pr.company_id = e.company_id
               JOIN job_levels jl ON pr.suggested_job_level_id = jl.level_id AND pr.company_id = jl.company_id
               WHERE pr.company_id = $1`;
    const params = [companyId];
    if (employeeId) {
      params.push(employeeId);
      q += ` AND pr.employee_id = $2`;
    }
    q += ` ORDER BY pr.created_at DESC`;
    const { rows } = await pool.query(q, params);
    return rows;
  }
};

export default PerformanceModel;
