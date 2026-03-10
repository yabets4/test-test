import pool from '../../../loaders/db.loader.js';

export default class LeavePolicyModel {
    async findAll(companyId) {
        const { rows } = await pool.query(
            `SELECT * FROM leave_policies WHERE company_id = $1 AND is_active = TRUE ORDER BY leave_type_name ASC`,
            [companyId]
        );
        return rows;
    }

    async findById(companyId, id) {
        const { rows } = await pool.query(
            `SELECT * FROM leave_policies WHERE company_id = $1 AND id = $2`,
            [companyId, id]
        );
        return rows[0] || null;
    }

    async create(companyId, data) {
        const {
            leave_type_key, leave_type_name, accrual_method, days_per_year,
            days_per_month, max_carryover_days, carryover_expiry_months,
            min_advance_notice_days, allow_half_day, requires_attachment,
            is_paid, gender_restricted, probation_allowed
        } = data;

        const { rows } = await pool.query(
            `INSERT INTO leave_policies (
        company_id, leave_type_key, leave_type_name, accrual_method, days_per_year,
        days_per_month, max_carryover_days, carryover_expiry_months,
        min_advance_notice_days, allow_half_day, requires_attachment,
        is_paid, gender_restricted, probation_allowed
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
      RETURNING *`,
            [
                companyId, leave_type_key, leave_type_name, accrual_method, days_per_year,
                days_per_month, max_carryover_days || 0, carryover_expiry_months || null,
                min_advance_notice_days || 0, allow_half_day ?? true, requires_attachment ?? false,
                is_paid ?? true, gender_restricted || 'none', probation_allowed ?? true
            ]
        );
        return rows[0];
    }

    async update(companyId, id, data) {
        const allowed = [
            'leave_type_name', 'accrual_method', 'days_per_year',
            'days_per_month', 'max_carryover_days', 'carryover_expiry_months',
            'min_advance_notice_days', 'allow_half_day', 'requires_attachment',
            'is_paid', 'gender_restricted', 'probation_allowed', 'is_active'
        ];
        const fields = [];
        const params = [companyId, id];
        let idx = 3;
        for (const k of allowed) {
            if (k in data) {
                fields.push(`${k} = $${idx++}`);
                params.push(data[k]);
            }
        }
        if (fields.length === 0) return null;
        fields.push(`updated_at = NOW()`);
        const q = `UPDATE leave_policies SET ${fields.join(', ')} WHERE company_id = $1 AND id = $2 RETURNING *`;
        const { rows } = await pool.query(q, params);
        return rows[0] || null;
    }

    async delete(companyId, id) {
        // Soft delete
        const { rows } = await pool.query(
            `UPDATE leave_policies SET is_active = FALSE, updated_at = NOW() WHERE company_id = $1 AND id = $2 RETURNING *`,
            [companyId, id]
        );
        return rows[0] || null;
    }
}
