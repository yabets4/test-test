import pool from '../../../loaders/db.loader.js';

class TermsModel {
    // ==================== PAYMENT TERMS ====================

    static async getAllPaymentTerms(companyId, activeOnly = false) {
        const query = activeOnly
            ? `SELECT t.*, 
                (SELECT json_agg(m.* ORDER BY m.milestone_id) FROM payment_term_milestones m WHERE m.payment_term_id = t.payment_term_id) as milestones
               FROM payment_terms t 
               WHERE t.company_id = $1 AND t.is_active = true 
               ORDER BY t.is_default DESC, t.term_name ASC`
            : `SELECT t.*, 
                (SELECT json_agg(m.* ORDER BY m.milestone_id) FROM payment_term_milestones m WHERE m.payment_term_id = t.payment_term_id) as milestones
               FROM payment_terms t 
               WHERE t.company_id = $1 
               ORDER BY t.is_default DESC, t.term_name ASC`;

        const result = await pool.query(query, [companyId]);
        return result.rows;
    }

    static async getPaymentTermById(id, companyId) {
        const query = `
            SELECT t.*, 
                (SELECT json_agg(m.* ORDER BY m.milestone_id) FROM payment_term_milestones m WHERE m.payment_term_id = t.payment_term_id) as milestones
            FROM payment_terms t 
            WHERE t.payment_term_id = $1 AND t.company_id = $2
        `;
        const result = await pool.query(query, [id, companyId]);
        return result.rows[0];
    }

    static async createPaymentTerm(data, companyId, userId) {
        const {
            term_name, description, days, is_active, is_default,
            late_fee_percentage, grace_period_days, dispute_window_days,
            milestones
        } = data;

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            if (is_default) {
                await client.query(
                    `UPDATE payment_terms SET is_default = false WHERE company_id = $1`,
                    [companyId]
                );
            }

            const query = `
                INSERT INTO payment_terms (
                    company_id, term_name, description, days, is_active, is_default, 
                    late_fee_percentage, grace_period_days, dispute_window_days,
                    created_by, updated_by
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
                RETURNING *
            `;

            const result = await client.query(query, [
                companyId,
                term_name,
                description || null,
                days || null,
                is_active !== false,
                is_default || false,
                late_fee_percentage || 0,
                grace_period_days || 0,
                dispute_window_days || 0,
                userId,
                userId
            ]);

            const newTerm = result.rows[0];

            if (milestones && Array.isArray(milestones)) {
                for (const m of milestones) {
                    await client.query(`
                        INSERT INTO payment_term_milestones (
                            payment_term_id, milestone_name, percentage, days_offset, trigger_event, description
                        ) VALUES ($1, $2, $3, $4, $5, $6)
                    `, [
                        newTerm.payment_term_id,
                        m.milestone_name,
                        m.percentage,
                        m.days_offset || 0,
                        m.trigger_event || 'ORDER_DATE',
                        m.description || null
                    ]);
                }
            }

            await client.query('COMMIT');
            return await this.getPaymentTermById(newTerm.payment_term_id, companyId);
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    static async updatePaymentTerm(id, data, companyId, userId) {
        const {
            term_name, description, days, is_active, is_default,
            late_fee_percentage, grace_period_days, dispute_window_days,
            milestones
        } = data;

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            if (is_default) {
                await client.query(
                    `UPDATE payment_terms SET is_default = false WHERE company_id = $1 AND payment_term_id != $2`,
                    [companyId, id]
                );
            }

            const query = `
                UPDATE payment_terms 
                SET term_name = $1, 
                    description = $2, 
                    days = $3, 
                    is_active = $4, 
                    is_default = $5,
                    late_fee_percentage = $6,
                    grace_period_days = $7,
                    dispute_window_days = $8,
                    updated_by = $9,
                    updated_at = CURRENT_TIMESTAMP
                WHERE payment_term_id = $10 AND company_id = $11
                RETURNING *
            `;

            const result = await client.query(query, [
                term_name,
                description || null,
                days || null,
                is_active !== false,
                is_default || false,
                late_fee_percentage || 0,
                grace_period_days || 0,
                dispute_window_days || 0,
                userId,
                id,
                companyId
            ]);

            if (result.rowCount === 0) {
                await client.query('ROLLBACK');
                return null;
            }

            // Sync Milestones
            if (milestones && Array.isArray(milestones)) {
                // Remove old milestones
                await client.query(`DELETE FROM payment_term_milestones WHERE payment_term_id = $1`, [id]);

                // Insert new ones
                for (const m of milestones) {
                    await client.query(`
                        INSERT INTO payment_term_milestones (
                            payment_term_id, milestone_name, percentage, days_offset, trigger_event, description
                        ) VALUES ($1, $2, $3, $4, $5, $6)
                    `, [
                        id,
                        m.milestone_name,
                        m.percentage,
                        m.days_offset || 0,
                        m.trigger_event || 'ORDER_DATE',
                        m.description || null
                    ]);
                }
            }

            await client.query('COMMIT');
            return await this.getPaymentTermById(id, companyId);
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    static async deletePaymentTerm(id, companyId) {
        const query = `DELETE FROM payment_terms WHERE payment_term_id = $1 AND company_id = $2 RETURNING *`;
        const result = await pool.query(query, [id, companyId]);
        return result.rows[0];
    }

    // ==================== DELIVERY TERMS ====================

    static async getAllDeliveryTerms(companyId, activeOnly = false) {
        const query = activeOnly
            ? `SELECT * FROM delivery_terms WHERE company_id = $1 AND is_active = true ORDER BY is_default DESC, term_code ASC`
            : `SELECT * FROM delivery_terms WHERE company_id = $1 ORDER BY is_default DESC, term_code ASC`;

        const result = await pool.query(query, [companyId]);
        return result.rows;
    }

    static async getDeliveryTermById(id, companyId) {
        const query = `SELECT * FROM delivery_terms WHERE delivery_term_id = $1 AND company_id = $2`;
        const result = await pool.query(query, [id, companyId]);
        return result.rows[0];
    }

    static async createDeliveryTerm(data, companyId, userId) {
        const {
            term_code, term_name, description, is_active, is_default,
            lead_time_days, partial_delivery_allowed, min_fill_rate_percentage,
            delay_penalty_percentage, claim_window_days
        } = data;

        // If setting as default, unset other defaults first
        if (is_default) {
            await pool.query(
                `UPDATE delivery_terms SET is_default = false WHERE company_id = $1`,
                [companyId]
            );
        }

        const query = `
            INSERT INTO delivery_terms (
                company_id, term_code, term_name, description, is_active, is_default,
                lead_time_days, partial_delivery_allowed, min_fill_rate_percentage,
                delay_penalty_percentage, claim_window_days,
                created_by, updated_by
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
            RETURNING *
        `;

        const result = await pool.query(query, [
            companyId,
            term_code,
            term_name,
            description || null,
            is_active !== false,
            is_default || false,
            lead_time_days || 0,
            partial_delivery_allowed !== false,
            min_fill_rate_percentage || 100.00,
            delay_penalty_percentage || 0,
            claim_window_days || 7,
            userId,
            userId
        ]);

        return result.rows[0];
    }

    static async updateDeliveryTerm(id, data, companyId, userId) {
        const {
            term_code, term_name, description, is_active, is_default,
            lead_time_days, partial_delivery_allowed, min_fill_rate_percentage,
            delay_penalty_percentage, claim_window_days
        } = data;

        // If setting as default, unset other defaults first
        if (is_default) {
            await pool.query(
                `UPDATE delivery_terms SET is_default = false WHERE company_id = $1 AND delivery_term_id != $2`,
                [companyId, id]
            );
        }

        const query = `
            UPDATE delivery_terms 
            SET term_code = $1, 
                term_name = $2, 
                description = $3, 
                is_active = $4, 
                is_default = $5,
                lead_time_days = $6,
                partial_delivery_allowed = $7,
                min_fill_rate_percentage = $8,
                delay_penalty_percentage = $9,
                claim_window_days = $10,
                updated_by = $11,
                updated_at = CURRENT_TIMESTAMP
            WHERE delivery_term_id = $12 AND company_id = $13
            RETURNING *
        `;

        const result = await pool.query(query, [
            term_code,
            term_name,
            description || null,
            is_active !== false,
            is_default || false,
            lead_time_days || 0,
            partial_delivery_allowed !== false,
            min_fill_rate_percentage || 100.00,
            delay_penalty_percentage || 0,
            claim_window_days || 7,
            userId,
            id,
            companyId
        ]);

        return result.rows[0];
    }

    static async deleteDeliveryTerm(id, companyId) {
        const query = `DELETE FROM delivery_terms WHERE delivery_term_id = $1 AND company_id = $2 RETURNING *`;
        const result = await pool.query(query, [id, companyId]);
        return result.rows[0];
    }
}

export const PaymentTermsModel = {
    async findAll(companyId, activeOnly = true) {
        return TermsModel.getAllPaymentTerms(companyId, activeOnly);
    }
};

export const DeliveryTermsModel = {
    async findAll(companyId, activeOnly = true) {
        return TermsModel.getAllDeliveryTerms(companyId, activeOnly);
    }
};

export default TermsModel;
