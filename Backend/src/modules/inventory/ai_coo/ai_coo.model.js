import pool from '../../../loaders/db.loader.js';

export const AiCooModel = {
    async getDashboardStats(companyId) {
        const queries = {
            activeRecommendations: `SELECT COUNT(*) FROM ai_coo_recommendations WHERE company_id = $1 AND is_resolved = FALSE`,
            criticalShortages: `SELECT COUNT(*) FROM ai_coo_recommendations WHERE company_id = $1 AND category = 'Production' AND priority = 'Critical' AND is_resolved = FALSE`,
            maintenanceRisks: `SELECT COUNT(*) FROM ai_coo_recommendations WHERE company_id = $1 AND category = 'Maintenance' AND is_resolved = FALSE`,
            trappedCapital: `SELECT SUM(impact_financial) FROM ai_coo_recommendations WHERE company_id = $1 AND category = 'Waste' AND is_resolved = FALSE`
        };

        const [recCount, criticalCount, maintCount, capitalSum] = await Promise.all([
            pool.query(queries.activeRecommendations, [companyId]),
            pool.query(queries.criticalShortages, [companyId]),
            pool.query(queries.maintenanceRisks, [companyId]),
            pool.query(queries.trappedCapital, [companyId])
        ]);

        return {
            activeRecommendations: parseInt(recCount.rows[0].count),
            criticalShortages: parseInt(criticalCount.rows[0].count),
            maintenanceRisks: parseInt(maintCount.rows[0].count),
            trappedCapital: parseFloat(capitalSum.rows[0].sum || 0)
        };
    },

    async getRecommendations(companyId) {
        const res = await pool.query(
            `SELECT * FROM ai_coo_recommendations 
       WHERE company_id = $1 AND is_resolved = FALSE
       ORDER BY CASE 
         WHEN priority = 'Critical' THEN 1 
         WHEN priority = 'Warning' THEN 2 
         ELSE 3 
       END, created_at DESC`,
            [companyId]
        );
        return res.rows;
    },

    async resolveRecommendation(companyId, id) {
        const res = await pool.query(
            `UPDATE ai_coo_recommendations 
       SET is_resolved = TRUE, resolved_at = NOW() 
       WHERE company_id = $1 AND id = $2
       RETURNING *`,
            [companyId, id]
        );
        return res.rows[0];
    }
};
