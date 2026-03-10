import pool from '../../loaders/db.loader.js';

export const InventoryValuationModel = {
    async calculateLiveValuation(companyId) {
        // 1. Raw Materials Valuation (Advanced 4-tier Batch Valuation)
        const rmRes = await pool.query(
            `SELECT
                SUM(CASE WHEN status = 'active' THEN quantity_available * unit_cost ELSE 0 END) AS active_value,
                SUM(quantity_reserved * unit_cost) AS reserved_value,
                SUM(CASE WHEN status = 'quarantine' THEN quantity_available * unit_cost ELSE 0 END) AS quarantined_value,
                SUM(CASE WHEN expiry_date < CURRENT_DATE + INTERVAL '30 days' AND status = 'active' THEN quantity_available * unit_cost ELSE 0 END) AS expiring_soon_value,
                json_agg(json_build_object(
                    'batch_id', batch_id, 
                    'raw_material_id', raw_material_id, 
                    'qty', quantity_available, 
                    'cost', unit_cost, 
                    'status', status,
                    'expiry', expiry_date
                )) FILTER (WHERE quantity_available > 0) as batches
             FROM raw_material_batches
             WHERE company_id = $1`,
            [companyId]
        );
        const r = rmRes.rows[0] || {};
        const rawMaterialValue = parseFloat(r.active_value || 0);

        // 2. Finished Goods Valuation (Pooled - Future upgrade to batch recommended)
        const fgRes = await pool.query(
            `SELECT finished_product_id, product_name, quantity, cost_price 
             FROM finished_products 
             WHERE company_id = $1 AND quantity > 0`,
            [companyId]
        );
        const finishedGoods = fgRes.rows.map(r => ({
            ...r,
            line_value: parseFloat(r.quantity) * parseFloat(r.cost_price)
        }));
        const finishedGoodsValue = finishedGoods.reduce((acc, r) => acc + r.line_value, 0);

        return {
            companyId,
            date: new Date().toISOString().split('T')[0],
            rawMaterialValue, // mapped to active_status for legacy compatibility
            finishedGoodsValue,
            totalValue: rawMaterialValue + finishedGoodsValue,
            financialMetrics: {
                active_capital: rawMaterialValue,
                reserved_capital: parseFloat(r.reserved_value || 0),
                quarantined_exposure: parseFloat(r.quarantined_value || 0),
                at_risk_30d: parseFloat(r.expiring_soon_value || 0)
            },
            breakdown: {
                rawMaterialBatches: r.batches || [],
                finishedGoods
            }
        };
    },

    async saveSnapshot(companyId, data) {
        const query = `
            INSERT INTO inventory_valuation_snapshots (
                company_id, snapshot_date, raw_material_value, finished_goods_value, 
                total_value, raw_material_breakdown, finished_goods_breakdown
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)
            ON CONFLICT (company_id, snapshot_date) 
            DO UPDATE SET 
                raw_material_value = EXCLUDED.raw_material_value,
                finished_goods_value = EXCLUDED.finished_goods_value,
                total_value = EXCLUDED.total_value,
                raw_material_breakdown = EXCLUDED.raw_material_breakdown,
                finished_goods_breakdown = EXCLUDED.finished_goods_breakdown,
                created_at = NOW()
            RETURNING *;
        `;
        const values = [
            companyId,
            data.date,
            data.rawMaterialValue,
            data.finishedGoodsValue,
            data.totalValue,
            JSON.stringify(data.breakdown.rawMaterials),
            JSON.stringify(data.breakdown.finishedGoods)
        ];
        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    async getHistory(companyId, limit = 30) {
        const query = `
            SELECT snapshot_date, raw_material_value, finished_goods_value, total_value 
            FROM inventory_valuation_snapshots 
            WHERE company_id = $1 
            ORDER BY snapshot_date DESC 
            LIMIT $2
        `;
        const { rows } = await pool.query(query, [companyId, limit]);
        return rows;
    }
};
