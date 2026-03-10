import pool from "../../../loaders/db.loader.js";

export const CouponModel = {
    async findAll(companyId) {
        const result = await pool.query(
            `SELECT * FROM marketing_coupons WHERE company_id = $1 ORDER BY valid_from DESC`,
            [companyId]
        );
        return result.rows;
    },

    async findById(companyId, couponId) {
        const result = await pool.query(
            `SELECT * FROM marketing_coupons WHERE company_id = $1 AND coupon_id = $2`,
            [companyId, couponId]
        );
        return result.rows[0];
    },

    async findByCode(companyId, code) {
        const result = await pool.query(
            `SELECT * FROM marketing_coupons WHERE company_id = $1 AND code = $2 AND is_active = true`,
            [companyId, code]
        );
        return result.rows[0];
    },

    async insert(companyId, data) {
        const result = await pool.query(
            `INSERT INTO marketing_coupons (
        company_id, code, discount_type, discount_value, valid_from, valid_until, 
        usage_limit, min_purchase_amount, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
            [
                companyId,
                data.code.toUpperCase(),
                data.discount_type,
                data.discount_value,
                data.valid_from || null,
                data.valid_until || null,
                data.usage_limit || null,
                data.min_purchase_amount || 0,
                data.is_active !== undefined ? data.is_active : true
            ]
        );
        return result.rows[0];
    },

    async update(companyId, couponId, data) {
        const result = await pool.query(
            `UPDATE marketing_coupons SET
        code = COALESCE($3, code),
        discount_type = COALESCE($4, discount_type),
        discount_value = COALESCE($5, discount_value),
        valid_from = $6,
        valid_until = $7,
        usage_limit = $8,
        min_purchase_amount = $9,
        is_active = COALESCE($10, is_active)
      WHERE company_id = $1 AND coupon_id = $2
      RETURNING *`,
            [
                companyId,
                couponId,
                data.code ? data.code.toUpperCase() : null,
                data.discount_type,
                data.discount_value,
                data.valid_from,
                data.valid_until,
                data.usage_limit,
                data.min_purchase_amount,
                data.is_active
            ]
        );
        return result.rows[0];
    },

    async incrementUsage(companyId, couponId) {
        await pool.query(
            `UPDATE marketing_coupons SET used_count = used_count + 1 WHERE company_id = $1 AND coupon_id = $2`,
            [companyId, couponId]
        );
    },

    async remove(companyId, couponId) {
        const result = await pool.query(
            `DELETE FROM marketing_coupons WHERE company_id = $1 AND coupon_id = $2 RETURNING *`,
            [companyId, couponId]
        );
        return result.rows[0];
    }
};
