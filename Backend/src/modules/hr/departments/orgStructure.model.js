import pool from '../../../loaders/db.loader.js';

const OrgStructureModel = {
    async addReportingChain(companyId, data) {
        const res = await pool.query(
            `INSERT INTO org_structure 
       (company_id, job_level_id, reports_to_job_level_id, effective_from, effective_to)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [companyId, data.job_level_id, data.reports_to_job_level_id, data.effective_from || new Date(), data.effective_to || null]
        );
        return res.rows[0];
    },

    async updateReportingChain(companyId, id, data) {
        const res = await pool.query(
            `UPDATE org_structure SET 
       reports_to_job_level_id = COALESCE($1, reports_to_job_level_id),
       effective_from = COALESCE($2, effective_from),
       effective_to = $3
       WHERE company_id = $4 AND id = $5 RETURNING *`,
            [data.reports_to_job_level_id, data.effective_from, data.effective_to, companyId, id]
        );
        return res.rows[0];
    },

    async list(companyId) {
        const res = await pool.query(
            `SELECT os.*, jl1.level_name as job_level_name, jl2.level_name as reports_to_name
       FROM org_structure os
       JOIN job_levels jl1 ON os.job_level_id = jl1.level_id AND os.company_id = jl1.company_id
       JOIN job_levels jl2 ON os.reports_to_job_level_id = jl2.level_id AND os.company_id = jl2.company_id
       WHERE os.company_id = $1
       ORDER BY os.effective_from DESC`,
            [companyId]
        );
        return res.rows;
    },

    async getHierarchy(companyId) {
        // Recursive CTE to build the full reporting tree
        const res = await pool.query(
            `WITH RECURSIVE hierarchy AS (
        -- Root nodes (levels that don't report to anyone in the current active structure)
        SELECT jl.level_id, jl.level_name, NULL::VARCHAR as reports_to, 1 as depth
        FROM job_levels jl
        WHERE jl.company_id = $1
          AND jl.level_id NOT IN (SELECT job_level_id FROM org_structure WHERE company_id = $1 AND (effective_to IS NULL OR effective_to >= CURRENT_DATE))
        
        UNION ALL
        
        -- Recursive joins
        SELECT jl.level_id, jl.level_name, os.reports_to_job_level_id, h.depth + 1
        FROM job_levels jl
        JOIN org_structure os ON jl.level_id = os.job_level_id AND jl.company_id = os.company_id
        JOIN hierarchy h ON os.reports_to_job_level_id = h.level_id
        WHERE jl.company_id = $1
          AND (os.effective_to IS NULL OR os.effective_to >= CURRENT_DATE)
      )
      SELECT * FROM hierarchy ORDER BY depth, reports_to`,
            [companyId]
        );
        return res.rows;
    }
};

export default OrgStructureModel;
