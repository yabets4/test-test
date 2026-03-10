import pool from "../../../loaders/db.loader.js";

export const TemplateModel = {
    async findAll(companyId) {
        const result = await pool.query(
            `SELECT * FROM marketing_templates WHERE company_id = $1 ORDER BY created_at DESC`,
            [companyId]
        );
        return result.rows;
    },

    async findById(companyId, templateId) {
        const result = await pool.query(
            `SELECT * FROM marketing_templates WHERE company_id = $1 AND template_id = $2`,
            [companyId, templateId]
        );
        return result.rows[0];
    },

    async insert(companyId, data) {
        const result = await pool.query(
            `INSERT INTO marketing_templates (
        company_id, name, channel, language, subject, content, variables
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
            [
                companyId,
                data.name,
                data.channel,
                data.language || 'en',
                data.subject || null,
                data.content,
                JSON.stringify(data.variables || [])
            ]
        );
        return result.rows[0];
    },

    async update(companyId, templateId, data) {
        const result = await pool.query(
            `UPDATE marketing_templates SET
        name = COALESCE($3, name),
        channel = COALESCE($4, channel),
        language = COALESCE($5, language),
        subject = COALESCE($6, subject),
        content = COALESCE($7, content),
        variables = COALESCE($8, variables),
        updated_at = CURRENT_TIMESTAMP
      WHERE company_id = $1 AND template_id = $2
      RETURNING *`,
            [
                companyId,
                templateId,
                data.name,
                data.channel,
                data.language,
                data.subject,
                data.content,
                data.variables ? JSON.stringify(data.variables) : null
            ]
        );
        return result.rows[0];
    },

    async remove(companyId, templateId) {
        const result = await pool.query(
            `DELETE FROM marketing_templates WHERE company_id = $1 AND template_id = $2 RETURNING *`,
            [companyId, templateId]
        );
        return result.rows[0];
    }
};
