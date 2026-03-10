import pool from "../../../loaders/db.loader.js";

export const AffiliateModel = {
    // --- Affiliate Entity Management ---
    async findAll(companyId) {
        const result = await pool.query(
            `SELECT a.*, t.name as tier_name, t.color_code as tier_color, t.commission_rate as tier_rate
             FROM marketing_affiliates a
             LEFT JOIN marketing_affiliate_tiers t ON a.tier_id = t.tier_id
             WHERE a.company_id = $1 ORDER BY a.created_at DESC`,
            [companyId]
        );
        return result.rows;
    },

    async findById(companyId, id) {
        const result = await pool.query(
            `SELECT a.*, t.name as tier_name, t.color_code as tier_color, t.commission_rate as tier_rate
             FROM marketing_affiliates a
             LEFT JOIN marketing_affiliate_tiers t ON a.tier_id = t.tier_id
             WHERE a.company_id = $1 AND a.affiliate_id = $2`,
            [companyId, id]
        );
        return result.rows[0];
    },

    async create(companyId, data) {
        const result = await pool.query(
            `INSERT INTO marketing_affiliates (
                company_id, name, organization, type, tier, tier_id,
                parent_affiliate_id, territory, contact_info, 
                metadata, payment_method, status, referral_code
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
            RETURNING *`,
            [
                companyId,
                data.name,
                data.organization,
                data.type,
                data.tier,
                data.tier_id,
                data.parent_affiliate_id,
                data.territory,
                JSON.stringify(data.contact_info || {}),
                JSON.stringify(data.metadata || {}),
                JSON.stringify(data.payment_method || {}),
                data.status || 'Pending',
                data.referral_code
            ]
        );
        return result.rows[0];
    },

    async update(companyId, id, data) {
        const result = await pool.query(
            `UPDATE marketing_affiliates SET
                name = COALESCE($3, name),
                organization = COALESCE($4, organization),
                type = COALESCE($5, type),
                tier = COALESCE($6, tier),
                tier_id = COALESCE($7, tier_id),
                parent_affiliate_id = COALESCE($8, parent_affiliate_id),
                territory = COALESCE($9, territory),
                contact_info = COALESCE($10, contact_info),
                metadata = COALESCE($11, metadata),
                payment_method = COALESCE($12, payment_method),
                status = COALESCE($13, status),
                updated_at = CURRENT_TIMESTAMP
            WHERE company_id = $1 AND affiliate_id = $2
            RETURNING *`,
            [
                companyId,
                id,
                data.name,
                data.organization,
                data.type,
                data.tier,
                data.tier_id,
                data.parent_affiliate_id,
                data.territory,
                data.contact_info ? JSON.stringify(data.contact_info) : null,
                data.metadata ? JSON.stringify(data.metadata) : null,
                data.payment_method ? JSON.stringify(data.payment_method) : null,
                data.status
            ]
        );
        return result.rows[0];
    },

    // --- Core Rules & Overrides ---
    async getRules(companyId, affiliateId) {
        // Fetch specific rules for this affiliate OR tier rules
        const affiliate = await this.findById(companyId, affiliateId);
        const result = await pool.query(
            `SELECT * FROM marketing_affiliate_rules 
             WHERE company_id = $1 
             AND (affiliate_id = $2 OR tier_id = $3) 
             AND is_active = TRUE
             ORDER BY affiliate_id NULLS LAST`,
            [companyId, affiliateId, affiliate?.tier_id]
        );
        return result.rows;
    },

    async createRule(companyId, data) {
        const result = await pool.query(
            `INSERT INTO marketing_affiliate_rules (
                company_id, affiliate_id, tier_id, product_category_id,
                commission_type, rate, min_volume_threshold, valid_from, valid_until
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *`,
            [
                companyId,
                data.affiliate_id,
                data.tier_id,
                data.product_category_id,
                data.commission_type,
                data.rate,
                data.min_volume_threshold || 0,
                data.valid_from || new Date(),
                data.valid_until
            ]
        );
        return result.rows[0];
    },

    async getProductOverrides(companyId) {
        const result = await pool.query(
            `SELECT * FROM marketing_affiliate_product_overrides WHERE company_id = $1`,
            [companyId]
        );
        return result.rows;
    },

    // --- Multi-Layer Commission Tracking ---
    async addCommission(companyId, data) {
        const result = await pool.query(
            `INSERT INTO marketing_affiliate_commissions (
                company_id, affiliate_id, order_id, quote_id, item_id,
                sale_amount, commission_amount, layer, status, 
                unlock_at, notes
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            RETURNING *`,
            [
                companyId,
                data.affiliate_id,
                data.order_id,
                data.quote_id,
                data.item_id,
                data.sale_amount,
                data.commission_amount,
                data.layer || 'Direct',
                data.status || 'Locked',
                data.unlock_at,
                data.notes
            ]
        );
        return result.rows[0];
    },

    // --- Ledger (Accounting Layer) ---
    async addLedgerEntry(companyId, data) {
        // This should be run in a transaction preferably
        const result = await pool.query(
            `INSERT INTO marketing_affiliate_ledger (
                company_id, affiliate_id, type, amount, balance_after, 
                reference_id, description
            ) VALUES ($1, $2, $3, $4, 
                (SELECT COALESCE(commission_balance, 0) FROM marketing_affiliates WHERE affiliate_id = $2) + 
                CASE WHEN $3 = 'Credit' THEN $4 ELSE -$4 END,
                $5, $6)
            RETURNING *`,
            [companyId, data.affiliate_id, data.type, data.amount, data.reference_id, data.description]
        );

        // Update affiliate master balance
        await pool.query(
            `UPDATE marketing_affiliates SET 
                commission_balance = $1
             WHERE affiliate_id = $2`,
            [result.rows[0].balance_after, data.affiliate_id]
        );

        return result.rows[0];
    },

    async getLedger(companyId, affiliateId) {
        const result = await pool.query(
            `SELECT * FROM marketing_affiliate_ledger 
             WHERE company_id = $1 AND affiliate_id = $2 
             ORDER BY created_at DESC`,
            [companyId, affiliateId]
        );
        return result.rows;
    },

    // --- Advanced Global Stats ---
    async getGlobalStats(companyId) {
        const statsRes = await pool.query(
            `SELECT 
                COUNT(affiliate_id) as total_partners,
                SUM(total_sales_generated) as total_sales,
                SUM(commission_balance) as total_accrued_commissions
             FROM marketing_affiliates 
             WHERE company_id = $1`,
            [companyId]
        );

        const payoutRes = await pool.query(
            `SELECT SUM(amount) as total_paid
             FROM marketing_affiliate_payouts
             WHERE company_id = $1 AND status = 'Completed'`,
            [companyId]
        );

        const riskRes = await pool.query(
            `SELECT 
                COUNT(*) FILTER (WHERE status = 'Locked') as locked_count,
                SUM(commission_amount) FILTER (WHERE status = 'Locked') as locked_amount
             FROM marketing_affiliate_commissions
             WHERE company_id = $1`,
            [companyId]
        );

        const stats = statsRes.rows[0];
        const payouts = payoutRes.rows[0];
        const risk = riskRes.rows[0];

        return {
            total_partners: parseInt(stats.total_partners || 0),
            total_sales: parseFloat(stats.total_sales || 0),
            total_accrued: parseFloat(stats.total_accrued_commissions || 0),
            total_paid: parseFloat(payouts.total_paid || 0),
            locked_commissions: parseFloat(risk.locked_amount || 0),
            locked_count: parseInt(risk.locked_count || 0)
        };
    },

    async updateCommissionStatus(companyId, id, status) {
        const result = await pool.query(
            `UPDATE marketing_affiliate_commissions SET status = $3 
             WHERE company_id = $1 AND commission_id = $2
             RETURNING *`,
            [companyId, id, status]
        );
        return result.rows[0];
    },

    async getCommissions(companyId, affiliateId = null) {
        let query = `SELECT * FROM marketing_affiliate_commissions WHERE company_id = $1`;
        const params = [companyId];
        if (affiliateId) {
            query += ` AND affiliate_id = $2`;
            params.push(affiliateId);
        }
        query += ` ORDER BY created_at DESC`;
        const { rows } = await pool.query(query, params);
        return rows;
    },

    // --- Payouts ---
    async createPayout(companyId, data) {
        const result = await pool.query(
            `INSERT INTO marketing_affiliate_payouts (
                company_id, affiliate_id, amount, payout_method, 
                reference_number, status
            ) VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                companyId,
                data.affiliate_id,
                data.amount,
                data.payout_method,
                data.reference_number,
                data.status || 'Pending'
            ]
        );
        return result.rows[0];
    },

    async getPayouts(companyId, affiliateId = null) {
        let query = `SELECT * FROM marketing_affiliate_payouts WHERE company_id = $1`;
        const params = [companyId];
        if (affiliateId) {
            query += ` AND affiliate_id = $2`;
            params.push(affiliateId);
        }
        query += ` ORDER BY created_at DESC`;
        const { rows } = await pool.query(query, params);
        return rows;
    },

    // Tier Management
    async createTier(companyID, data) {
        const query = `
            INSERT INTO marketing_affiliate_tiers (company_id, name, commission_rate, min_sales_threshold, color_code, description)
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`;
        const values = [companyID, data.name, data.commission_rate, data.min_sales_threshold, data.color_code, data.description];
        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    async updateTier(companyID, tierID, data) {
        const query = `
            UPDATE marketing_affiliate_tiers 
            SET name = $1, commission_rate = $2, min_sales_threshold = $3, color_code = $4, description = $5
            WHERE company_id = $6 AND tier_id = $7 RETURNING *`;
        const values = [data.name, data.commission_rate, data.min_sales_threshold, data.color_code, data.description, companyID, tierID];
        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    async getTiers(companyID) {
        const query = `SELECT * FROM marketing_affiliate_tiers WHERE company_id = $1 ORDER BY min_sales_threshold ASC`;
        const { rows } = await pool.query(query, [companyID]);
        return rows;
    },

    async deleteTier(companyID, tierID) {
        const query = `DELETE FROM marketing_affiliate_tiers WHERE company_id = $1 AND tier_id = $2`;
        await pool.query(query, [companyID, tierID]);
        return true;
    }
};
