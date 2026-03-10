import pool from "../../../loaders/db.loader.js";

export const ReferralModel = {
    async findAll(companyId) {
        const result = await pool.query(
            `SELECT r.*, cp.name 
       FROM marketing_referrals r
       JOIN customers c ON r.company_id = c.company_id AND r.referrer_id = c.id
       LEFT JOIN customer_profiles cp ON c.company_id = cp.company_id AND c.customer_id = cp.customer_id
       WHERE r.company_id = $1 ORDER BY r.created_at DESC`,
            [companyId]
        );
        return result.rows.map(r => ({
            ...r,
            referrer_name: r.name || `ID: ${r.referrer_id}`
        }));
    },

    async findById(companyId, referralId) {
        const result = await pool.query(
            `SELECT * FROM marketing_referrals WHERE company_id = $1 AND referral_id = $2`,
            [companyId, referralId]
        );
        return result.rows[0];
    },

    async insert(companyId, data) {
        const result = await pool.query(
            `INSERT INTO marketing_referrals (
        company_id, referrer_id, referral_code, reward_type, reward_value, status
      ) VALUES ($1, $2::BIGINT, $3, $4, $5, $6)
      RETURNING *`,
            [
                companyId,
                data.referrer_id,
                data.referral_code,
                data.reward_type,
                data.reward_value || 0,
                data.status || 'Pending'
            ]
        );
        return result.rows[0];
    },

    async updateStatus(companyId, referralId, status, referredId = null) {
        const result = await pool.query(
            `UPDATE marketing_referrals SET
        status = $3,
        referred_id = COALESCE($4, referred_id)
      WHERE company_id = $1 AND referral_id = $2
      RETURNING *`,
            [companyId, referralId, status, referredId]
        );
        return result.rows[0];
    }
};

export const LoyaltyModel = {
    async getBalance(companyId, customerId) {
        const result = await pool.query(
            `SELECT * FROM marketing_loyalty_points WHERE company_id = $1 AND customer_id = $2`,
            [companyId, customerId]
        );
        return result.rows[0] || { points_balance: 0, tier_level: 'Bronze' };
    },

    async updateBalance(companyId, customerId, points, type, referenceType = null, referenceId = null) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Update balance
            const balanceRes = await client.query(
                `INSERT INTO marketing_loyalty_points (company_id, customer_id, points_balance)
         VALUES ($1, $2, $3)
         ON CONFLICT (company_id, customer_id) 
         DO UPDATE SET points_balance = marketing_loyalty_points.points_balance + $3, updated_at = CURRENT_TIMESTAMP
         RETURNING *`,
                [companyId, customerId, points]
            );

            // Log transaction
            await client.query(
                `INSERT INTO marketing_loyalty_transactions (
          company_id, customer_id, points, type, reference_type, reference_id
        ) VALUES ($1, $2, $3, $4, $5, $6)`,
                [companyId, customerId, points, type, referenceType, referenceId]
            );

            await client.query('COMMIT');
            return balanceRes.rows[0];
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    },

    async getTransactions(companyId, customerId) {
        const result = await pool.query(
            `SELECT * FROM marketing_loyalty_transactions 
       WHERE company_id = $1 AND customer_id = $2 
       ORDER BY created_at DESC`,
            [companyId, customerId]
        );
        return result.rows;
    },

    async getSummary(companyId) {
        const pointsRes = await pool.query(
            `SELECT SUM(points) as points_issued FROM marketing_loyalty_transactions WHERE company_id = $1 AND type = 'Earned'`,
            [companyId]
        );
        const advocatesRes = await pool.query(
            `SELECT COUNT(DISTINCT referrer_id) as active_advocates FROM marketing_referrals WHERE company_id = $1`,
            [companyId]
        );
        return {
            points_issued: parseInt(pointsRes.rows[0].points_issued || 0),
            active_advocates: parseInt(advocatesRes.rows[0].active_advocates || 0)
        };
    },

    async getTiers(companyId) {
        const result = await pool.query(
            `SELECT * FROM marketing_loyalty_tiers WHERE company_id = $1 ORDER BY min_points ASC`,
            [companyId]
        );
        return result.rows;
    },

    async upsertTier(companyId, data) {
        const result = await pool.query(
            `INSERT INTO marketing_loyalty_tiers (company_id, name, min_points, benefits, multiplier)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (company_id, name)
       DO UPDATE SET 
         min_points = EXCLUDED.min_points,
         benefits = EXCLUDED.benefits,
         multiplier = EXCLUDED.multiplier,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
            [companyId, data.name, data.min_points, data.benefits, data.multiplier || 1.0]
        );
        return result.rows[0];
    },

    async getAllTransactions(companyId) {
        const result = await pool.query(
            `SELECT t.*, cp.name as customer_name
       FROM marketing_loyalty_transactions t
       JOIN customers c ON t.company_id = c.company_id AND t.customer_id = c.id
       LEFT JOIN customer_profiles cp ON c.company_id = cp.company_id AND c.customer_id = cp.customer_id
       WHERE t.company_id = $1
       ORDER BY t.created_at DESC`,
            [companyId]
        );
        return result.rows;
    }
};
