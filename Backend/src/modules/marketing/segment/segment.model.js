import pool from "../../../loaders/db.loader.js";

export const SegmentModel = {
    async findAll(companyId) {
        const result = await pool.query(
            `SELECT * FROM marketing_segments WHERE company_id = $1 ORDER BY created_at DESC`,
            [companyId]
        );
        return result.rows;
    },

    async findById(companyId, segmentId) {
        const result = await pool.query(
            `SELECT * FROM marketing_segments WHERE company_id = $1 AND segment_id = $2`,
            [companyId, segmentId]
        );
        return result.rows[0];
    },

    async insert(companyId, data) {
        const result = await pool.query(
            `INSERT INTO marketing_segments (
        company_id, name, description, type, rules
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
            [
                companyId,
                data.name,
                data.description || null,
                data.type || 'Dynamic',
                JSON.stringify(data.rules || {})
            ]
        );
        return result.rows[0];
    },

    async update(companyId, segmentId, data) {
        const result = await pool.query(
            `UPDATE marketing_segments SET
        name = COALESCE($3, name),
        description = COALESCE($4, description),
        type = COALESCE($5, type),
        rules = COALESCE($6, rules),
        updated_at = CURRENT_TIMESTAMP
      WHERE company_id = $1 AND segment_id = $2
      RETURNING *`,
            [
                companyId,
                segmentId,
                data.name,
                data.description,
                data.type,
                data.rules ? JSON.stringify(data.rules) : null
            ]
        );
        return result.rows[0];
    },

    async remove(companyId, segmentId) {
        const result = await pool.query(
            `DELETE FROM marketing_segments WHERE company_id = $1 AND segment_id = $2 RETURNING *`,
            [companyId, segmentId]
        );
        return result.rows[0];
    },

    // Member Management
    async getMembers(companyId, segmentId) {
        const result = await pool.query(
            `SELECT m.*, cp.name, cp.email 
       FROM marketing_segment_members m
       JOIN customer_profiles cp ON m.company_id = cp.company_id AND m.customer_id = cp.customer_id
       WHERE m.company_id = $1 AND m.segment_id = $2`,
            [companyId, segmentId]
        );
        return result.rows;
    },

    async addMember(companyId, segmentId, customerId) {
        const result = await pool.query(
            `INSERT INTO marketing_segment_members (company_id, segment_id, customer_id)
       VALUES ($1, $2, $3)
       ON CONFLICT DO NOTHING
       RETURNING *`,
            [companyId, segmentId, customerId]
        );
        return result.rows[0];
    },

    async removeMember(companyId, segmentId, customerId) {
        const result = await pool.query(
            `DELETE FROM marketing_segment_members 
       WHERE company_id = $1 AND segment_id = $2 AND customer_id = $3
       RETURNING *`,
            [companyId, segmentId, customerId]
        );
        return result.rows[0];
    },

    async clearMembers(companyId, segmentId) {
        await pool.query(
            `DELETE FROM marketing_segment_members WHERE company_id = $1 AND segment_id = $2`,
            [companyId, segmentId]
        );
    }
};
