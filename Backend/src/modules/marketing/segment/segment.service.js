import { SegmentModel } from "./segment.model.js";
import pool from "../../../loaders/db.loader.js";

export const SegmentService = {
    async list(companyId) {
        return await SegmentModel.findAll(companyId);
    },

    async get(companyId, segmentId) {
        return await SegmentModel.findById(companyId, segmentId);
    },

    async create(companyId, data) {
        if (!data.name) throw new Error("Segment name is required");
        return await SegmentModel.insert(companyId, data);
    },

    async update(companyId, segmentId, data) {
        return await SegmentModel.update(companyId, segmentId, data);
    },

    async delete(companyId, segmentId) {
        return await SegmentModel.remove(companyId, segmentId);
    },

    async getMembers(companyId, segmentId) {
        return await SegmentModel.getMembers(companyId, segmentId);
    },

    // This is a placeholder for the rule-based logic to auto-populate segments
    async refreshDynamicSegment(companyId, segmentId) {
        const segment = await SegmentModel.findById(companyId, segmentId);
        if (!segment || segment.type !== 'Dynamic') return;

        const rules = Array.isArray(segment.rules) ? segment.rules : JSON.parse(segment.rules || '[]');
        if (rules.length === 0) return;

        // Base query - all customers
        let query = `
            SELECT DISTINCT cp.customer_id 
            FROM customer_profiles cp
            LEFT JOIN marketing_loyalty_points lp ON cp.customer_id::bigint = lp.customer_id AND cp.company_id = lp.company_id
            LEFT JOIN (
                SELECT lead_id, company_id, SUM(total_amount) as total_spent, COUNT(*) as order_count, MAX(order_date) as last_order_date
                FROM orders
                GROUP BY lead_id, company_id
            ) o ON o.company_id = cp.company_id AND o.lead_id = (SELECT lead_id FROM leads l WHERE l.customer_id = cp.customer_id AND l.company_id = cp.company_id LIMIT 1)
            WHERE cp.company_id = $1
        `;

        const params = [companyId];
        let paramIndex = 2;

        for (const rule of rules) {
            let condition = '';
            const val = rule.value;

            switch (rule.field) {
                case 'total_spent':
                    condition = `AND COALESCE(o.total_spent, 0) ${rule.operator} $${paramIndex++}`;
                    params.push(val);
                    break;
                case 'order_count':
                    condition = `AND COALESCE(o.order_count, 0) ${rule.operator} $${paramIndex++}`;
                    params.push(val);
                    break;
                case 'last_order_days':
                    // e.g. last_order_days < 30
                    const op = rule.operator === '>' ? '<' : '>'; // More days means older, so reverse for "since"
                    condition = `AND o.last_order_date ${op} CURRENT_DATE - INTERVAL '$${paramIndex++} days'`;
                    params.push(val);
                    break;
                case 'points_balance':
                    condition = `AND COALESCE(lp.points_balance, 0) ${rule.operator} $${paramIndex++}`;
                    params.push(val);
                    break;
                case 'tier_level':
                    condition = `AND lp.tier_level ${rule.operator} $${paramIndex++}`;
                    params.push(val);
                    break;
                case 'location':
                    condition = `AND (cp.shipping_address ILIKE $${paramIndex} OR cp.billing_address ILIKE $${paramIndex})`;
                    params.push(`%${val}%`);
                    paramIndex++;
                    break;
                case 'purchased_product_id':
                    condition = `AND EXISTS (
                        SELECT 1 FROM orders ord 
                        JOIN order_items oi ON ord.company_id = oi.company_id AND ord.order_id = oi.order_id
                        WHERE ord.company_id = cp.company_id 
                        AND ord.lead_id = o.lead_id
                        AND oi.product_id = $${paramIndex}
                    )`;
                    params.push(val);
                    paramIndex++;
                    break;
            }
            query += ` ${condition}`;
        }

        const result = await pool.query(query, params);
        const customerIds = result.rows.map(r => r.customer_id);

        // Update members
        await SegmentModel.clearMembers(companyId, segmentId);
        for (const customerId of customerIds) {
            await SegmentModel.addMember(companyId, segmentId, customerId);
        }

        // Update last_refreshed timestamp - assumed column exists or add it
        await pool.query(
            `UPDATE marketing_segments SET last_refreshed = CURRENT_TIMESTAMP WHERE company_id = $1 AND segment_id = $2`,
            [companyId, segmentId]
        );

        return customerIds;
    }
};
