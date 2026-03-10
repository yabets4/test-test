import pool from "../../../loaders/db.loader.js";

export const AutomationModel = {
    async findAll(companyId) {
        const result = await pool.query(
            `SELECT * FROM marketing_automation_rules WHERE company_id = $1 ORDER BY created_at DESC`,
            [companyId]
        );
        return result.rows;
    },

    async findById(companyId, ruleId) {
        const result = await pool.query(
            `SELECT * FROM marketing_automation_rules WHERE company_id = $1 AND rule_id = $2`,
            [companyId, ruleId]
        );
        return result.rows[0];
    },

    async insert(companyId, data) {
        const result = await pool.query(
            `INSERT INTO marketing_automation_rules (
        company_id, name, trigger_type, trigger_config, actions, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
            [
                companyId,
                data.name,
                data.trigger_type,
                JSON.stringify(data.trigger_config || {}),
                JSON.stringify(data.actions || []),
                data.is_active !== undefined ? data.is_active : true
            ]
        );
        return result.rows[0];
    },

    async update(companyId, ruleId, data) {
        const result = await pool.query(
            `UPDATE marketing_automation_rules SET
        name = COALESCE($3, name),
        trigger_type = COALESCE($4, trigger_type),
        trigger_config = COALESCE($5, trigger_config),
        actions = COALESCE($6, actions),
        is_active = COALESCE($7, is_active),
        updated_at = CURRENT_TIMESTAMP
      WHERE company_id = $1 AND rule_id = $2
      RETURNING *`,
            [
                companyId,
                ruleId,
                data.name,
                data.trigger_type,
                data.trigger_config ? JSON.stringify(data.trigger_config) : null,
                data.actions ? JSON.stringify(data.actions) : null,
                data.is_active
            ]
        );
        return result.rows[0];
    },

    async remove(companyId, ruleId) {
        const result = await pool.query(
            `DELETE FROM marketing_automation_rules WHERE company_id = $1 AND rule_id = $2 RETURNING *`,
            [companyId, ruleId]
        );
        return result.rows[0];
    }
};
