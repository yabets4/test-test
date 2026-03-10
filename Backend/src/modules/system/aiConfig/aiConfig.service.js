import pool from '../../../loaders/db.loader.js';

export default {
    async getAiConfig(companyId) {
        const res = await pool.query(
            'SELECT * FROM ai_configurations WHERE company_id = $1',
            [companyId]
        );
        return res.rows[0] || null;
    },

    async upsertAiConfig(companyId, data) {
        const { gemini_api_key, openai_api_key, anthropic_api_key } = data;

        const res = await pool.query(
            `INSERT INTO ai_configurations (company_id, gemini_api_key, openai_api_key, anthropic_api_key, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (company_id)
       DO UPDATE SET 
         gemini_api_key = EXCLUDED.gemini_api_key,
         openai_api_key = EXCLUDED.openai_api_key,
         anthropic_api_key = EXCLUDED.anthropic_api_key,
         updated_at = NOW()
       RETURNING *`,
            [companyId, gemini_api_key, openai_api_key, anthropic_api_key]
        );

        return res.rows[0];
    }
};
