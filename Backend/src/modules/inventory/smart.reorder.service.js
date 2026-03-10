import pool from '../../loaders/db.loader.js';

/**
 * Predictive Reordering Service.
 * Analyzes stock, reservations, and consumption trends to suggest early reorders.
 */
export const SmartReorderService = {
    /**
     * Scans for materials that need reordering based on ATP and Project Demand.
     */
    async scan(companyId) {
        const query = `
            WITH MaterialStatus AS (
                SELECT 
                    rm.raw_material_id,
                    rm.name,
                    rm.uom,
                    rm.reorder_point,
                    rm.reorder_quantity,
                    COALESCE(SUM(rb.quantity_available - rb.quantity_reserved) FILTER (WHERE rb.status = 'active'), 0) AS atp,
                    (SELECT COALESCE(SUM(quantity), 0) FROM product_material_reservations WHERE company_id = rm.company_id AND raw_material_id = rm.raw_material_id AND status = 'Active') as total_reserved,
                    (SELECT COALESCE(SUM(quantity), 0) FROM bom_components bc 
                     JOIN projects p ON bc.bom_id = p.bom_id AND bc.company_id = p.company_id
                     WHERE bc.company_id = rm.company_id AND (bc.component_id = rm.raw_material_id OR bc.name = rm.name)
                       AND p.status IN ('Draft', 'planned', 'Approved')
                    ) as pending_demand
                FROM raw_materials rm
                LEFT JOIN raw_material_batches rb ON rm.company_id = rb.company_id AND rm.raw_material_id = rb.raw_material_id
                WHERE rm.company_id = $1
                GROUP BY rm.company_id, rm.raw_material_id, rm.name, rm.uom, rm.reorder_point, rm.reorder_quantity
            )
            SELECT * FROM MaterialStatus
            WHERE atp <= reorder_point OR (atp - pending_demand) <= 0;
        `;

        const { rows } = await pool.query(query, [companyId]);

        for (const item of rows) {
            const alertType = item.atp <= item.reorder_point ? 'RO_POINT_REACHED' : 'DEMAND_SURGE';
            const msg = alertType === 'RO_POINT_REACHED'
                ? `Low Stock: "${item.name}" is at ${item.atp} ${item.uom} (Reorder Point: ${item.reorder_point}).`
                : `Predictive Alert: Future project demand for "${item.name}" exceeds current ATP. Suggest ordering ${item.reorder_quantity} now.`;

            // Avoid duplicate alerts for same day?
            await pool.query(
                `INSERT INTO financial_ai_logs (company_id, event_type, context_snapshot, recommendation_text)
                  VALUES ($1, $2, $3, $4)
                  ON CONFLICT DO NOTHING`, // Need a unique index or logic to avoid spam
                [companyId, 'smart_reorder_alert', JSON.stringify({ material_id: item.raw_material_id, alertType, atp: item.atp, demand: item.pending_demand }), msg]
            );
        }

        return rows;
    }
};
