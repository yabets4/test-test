import pool from "../../../loaders/db.loader.js";

export const CampaignModel = {
    async findAll(companyId) {
        const result = await pool.query(
            `SELECT * FROM marketing_campaigns WHERE company_id = $1 ORDER BY created_at DESC`,
            [companyId]
        );
        return result.rows;
    },

    async findById(companyId, campaignId) {
        const result = await pool.query(
            `SELECT * FROM marketing_campaigns WHERE company_id = $1 AND campaign_id = $2`,
            [companyId, campaignId]
        );
        return result.rows[0];
    },

    async insert(companyId, data) {
        const result = await pool.query(
            `INSERT INTO marketing_campaigns (
        company_id, name, type, start_date, end_date, budget, status, channels,
        description, responsible_staff_id, allocated_account_id, segment_id, related_project_id, target_product_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *`,
            [
                companyId,
                data.name,
                data.type,
                data.start_date || null,
                data.end_date || null,
                data.budget || 0,
                data.status || 'Draft',
                JSON.stringify(data.channels || []),
                data.description || null,
                data.responsible_staff_id || null,
                data.allocated_account_id || null,
                data.segment_id || null,
                data.related_project_id || null,
                data.target_product_id || null
            ]
        );
        return result.rows[0];
    },

    async update(companyId, campaignId, data) {
        const result = await pool.query(
            `UPDATE marketing_campaigns SET
        name = COALESCE($3, name),
        type = COALESCE($4, type),
        start_date = $5,
        end_date = $6,
        budget = COALESCE($7, budget),
        status = COALESCE($8, status),
        channels = COALESCE($9, channels),
        description = COALESCE($10, description),
        responsible_staff_id = COALESCE($11, responsible_staff_id),
        allocated_account_id = COALESCE($12, allocated_account_id),
        segment_id = COALESCE($13, segment_id),
        related_project_id = COALESCE($14, related_project_id),
        target_product_id = COALESCE($15, target_product_id),
        updated_at = CURRENT_TIMESTAMP
      WHERE company_id = $1 AND campaign_id = $2
      RETURNING *`,
            [
                companyId,
                campaignId,
                data.name,
                data.type,
                data.start_date,
                data.end_date,
                data.budget,
                data.status,
                data.channels ? JSON.stringify(data.channels) : null,
                data.description,
                data.responsible_staff_id,
                data.allocated_account_id,
                data.segment_id,
                data.related_project_id,
                data.target_product_id
            ]
        );
        return result.rows[0];
    },

    async getAggregatedCampaign(companyId, campaignId) {
        const result = await pool.query(
            `SELECT c.*, 
            e.name as responsible_staff_name,   
            s.name as segment_name,
            p.name as project_name
            FROM marketing_campaigns c
            LEFT JOIN employees e ON c.responsible_staff_id::text = e.employee_id AND c.company_id = e.company_id
            LEFT JOIN marketing_segments s ON c.segment_id = s.segment_id AND c.company_id = s.company_id
            LEFT JOIN projects p ON c.related_project_id = p.id AND c.company_id = p.company_id
            WHERE c.company_id = $1 AND c.campaign_id = $2`,
            [companyId, campaignId]
        );
        return result.rows[0];
    },

    async incrementRevenue(companyId, campaignId, amount) {
        const result = await pool.query(
            `UPDATE marketing_campaigns 
             SET actual_revenue = actual_revenue + $3 
             WHERE company_id = $1 AND campaign_id = $2
             RETURNING *`,
            [companyId, campaignId, amount]
        );
        return result.rows[0];
    },

    async getIntegrationData(companyId) {
        const [employees, projects, segments, products, smsTemplates, telegramTemplates] = await Promise.all([
            pool.query(`SELECT employee_id, name FROM employees WHERE company_id = $1 AND status = 'Active'`, [companyId]),
            pool.query(`SELECT id, name FROM projects WHERE company_id = $1`, [companyId]),
            pool.query(`SELECT segment_id, name FROM marketing_segments WHERE company_id = $1`, [companyId]),
            pool.query(`SELECT product_id as id, product_name as name FROM products WHERE company_id = $1`, [companyId]),
            pool.query(`SELECT id, name FROM sms_templates WHERE company_id = $1`, [companyId]),
            pool.query(`SELECT id, name FROM telegram_templates WHERE company_id = $1`, [companyId])
        ]);

        return {
            employees: employees.rows,
            projects: projects.rows,
            segments: segments.rows,
            products: products.rows,
            smsTemplates: smsTemplates.rows,
            telegramTemplates: telegramTemplates.rows
        };
    },

    async remove(companyId, campaignId) {
        const result = await pool.query(
            `DELETE FROM marketing_campaigns WHERE company_id = $1 AND campaign_id = $2 RETURNING *`,
            [companyId, campaignId]
        );
        return result.rows[0];
    }
};
