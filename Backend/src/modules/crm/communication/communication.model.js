import pool from '../../../loaders/db.loader.js';

const TABLE = 'communication_history';

export class CommunicationModel {
    /**
     * Create a new communication entry.
     */
    static async create(data) {
        const { company_id, entity_type, entity_id, type, summary, details, created_by } = data;
        const sql = `
            INSERT INTO ${TABLE} (company_id, entity_type, entity_id, type, summary, details, created_by)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `;
        const params = [company_id, entity_type, entity_id, type, summary, details, created_by];
        const result = await pool.query(sql, params);
        return result.rows[0];
    }

    /**
     * Get all communications for a specific entity, ordered by most recent.
     * Scoped by company_id for multi-tenant safety.
     */
    static async findByEntity(companyId, entityType, entityId) {
        const sql = `
            SELECT 
                ch.*,
                up.name as created_by_name
            FROM ${TABLE} ch
            LEFT JOIN users u ON ch.created_by = u.id
            LEFT JOIN user_profiles up ON u.company_id = up.company_id AND u.user_id = up.user_id
            WHERE ch.company_id = $1 
              AND ch.entity_type = $2 
              AND ch.entity_id = $3
            ORDER BY ch.occurred_at DESC
        `;
        const result = await pool.query(sql, [companyId, entityType, entityId]);
        return result.rows;
    }

    /**
     * Get a brief summary of recent communications for AI context.
     * Returns the last N entries for an entity, formatted for prompt injection.
     */
    static async getSummaryForAI(companyId, entityType, entityId, limit = 5) {
        const sql = `
            SELECT type, summary, details, occurred_at
            FROM ${TABLE}
            WHERE company_id = $1 
              AND entity_type = $2 
              AND entity_id = $3
            ORDER BY occurred_at DESC
            LIMIT $4
        `;
        const result = await pool.query(sql, [companyId, entityType, entityId, limit]);
        return result.rows;
    }

    /**
     * Get all communications for a company (dashboard / global view).
     */
    static async findAll(companyId, limit = 50) {
        const sql = `
            SELECT 
                ch.*,
                up.name as created_by_name
            FROM ${TABLE} ch
            LEFT JOIN users u ON ch.created_by = u.id
            LEFT JOIN user_profiles up ON u.company_id = up.company_id AND u.user_id = up.user_id
            WHERE ch.company_id = $1
            ORDER BY ch.occurred_at DESC
            LIMIT $2
        `;
        const result = await pool.query(sql, [companyId, limit]);
        return result.rows;
    }

    /**
     * Delete a communication entry (scoped to company for safety).
     */
    static async delete(companyId, id) {
        const sql = `
            DELETE FROM ${TABLE} 
            WHERE communication_id = $1 AND company_id = $2
            RETURNING *
        `;
        const result = await pool.query(sql, [id, companyId]);
        return result.rows[0];
    }
}
