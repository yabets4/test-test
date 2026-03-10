import pool from '../../loaders/db.loader.js';

export const NotificationModel = {
    async create(companyId, data) {
        const { user_id, title, message, type, reference_id } = data;
        const query = `
            INSERT INTO notifications (company_id, user_id, title, message, type, reference_id)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;
        const { rows } = await pool.query(query, [companyId, user_id, title, message, type, reference_id]);
        return rows[0];
    },

    async findAll(companyId, userId, limit = 50, offset = 0) {
        const query = `
            SELECT * FROM notifications 
            WHERE company_id = $1 AND user_id = $2
            ORDER BY created_at DESC
            LIMIT $3 OFFSET $4
        `;
        const { rows } = await pool.query(query, [companyId, userId, limit, offset]);
        return rows;
    },

    async markAsRead(companyId, notificationId) {
        const query = `
            UPDATE notifications 
            SET is_read = TRUE 
            WHERE id = $1 AND company_id = $2
            RETURNING *
        `;
        const { rows } = await pool.query(query, [notificationId, companyId]);
        return rows[0];
    },

    async getUnreadCount(companyId, userId) {
        const query = `
            SELECT COUNT(*) as count FROM notifications 
            WHERE company_id = $1 AND user_id = $2 AND is_read = FALSE
        `;
        const { rows } = await pool.query(query, [companyId, userId]);
        return parseInt(rows[0].count);
    }
};

export default NotificationModel;
