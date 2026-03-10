/**
 * inventory.job.js
 * Daily job to scan for overstocked, slow-moving, or unused inventory.
 * AND prepares "Operational Snapshots" for the AI COO.
 * 
 * Objectives:
 * 1. Scan Production Pipeline (Projects + BOMs) for raw material gaps.
 * 2. Scan Inventory Health (Raw Materials + Finished Goods) for consumption trends.
 * 3. Scan Machinery Maintenance history for predictive failure probability.
 * 4. Save snapshots for the AI COO dashboard.
 */
import cron from 'node-cron';
import pool from '../loaders/db.loader.js';
import logger from '../config/logger.config.js';

const SLOW_MOVING_DAYS = 60;
const OVERSTOCK_WEEKS = 12;

cron.schedule('0 0 * * *', async () => {
    logger.info('[InventoryJob] Starting Deep Factory Audit & Snapshot Preparation...');
    const client = await pool.connect();

    try {
        const { rows: companies } = await client.query('SELECT company_id FROM companies WHERE status = $1', ['active']);

        for (const company of companies) {
            const companyId = company.company_id;
            await client.query('BEGIN');

            logger.info(`[InventoryJob] Auditing Company: ${companyId}`);

            // 1. UPDATE RM INTEGRITY FLAGS (Deterministic)
            const rmScanQuery = `
                WITH consumption_stats AS (
                    SELECT 
                        rm.company_id,
                        rm.raw_material_id,
                        COALESCE(SUM(rmm.quantity) FILTER (WHERE rmm.movement_date > CURRENT_DATE - INTERVAL '30 days'), 0) / 30.0 as avg_daily_consumption,
                        MAX(rmm.movement_date) FILTER (WHERE rmm.movement_type IN ('Outbound', 'Adjustment')) as last_outbound
                    FROM raw_materials rm
                    LEFT JOIN raw_material_movements rmm ON rm.company_id = rmm.company_id AND rm.raw_material_id = rmm.raw_material_id
                    WHERE rm.company_id = $1
                    GROUP BY rm.company_id, rm.raw_material_id
                )
                UPDATE raw_materials rm
                SET 
                    last_consumption_at = cs.last_outbound,
                    stock_integrity_status = CASE
                        WHEN rm.current_stock <= rm.minimum_stock THEN 'Low Stock'
                        WHEN cs.last_outbound < CURRENT_DATE - INTERVAL '${SLOW_MOVING_DAYS} days' OR cs.last_outbound IS NULL THEN 'Slow-moving'
                        WHEN cs.avg_daily_consumption > 0 AND rm.current_stock > (cs.avg_daily_consumption * 7 * ${OVERSTOCK_WEEKS}) THEN 'Overstocked'
                        ELSE 'Balanced'
                    END,
                    inventory_notes = CASE
                        WHEN rm.current_stock <= rm.minimum_stock THEN 'Active consumption below safety buffer.'
                        WHEN cs.last_outbound < CURRENT_DATE - INTERVAL '${SLOW_MOVING_DAYS} days' THEN 'No outbound movement in 60+ days.'
                        WHEN cs.avg_daily_consumption > 0 AND rm.current_stock > (cs.avg_daily_consumption * 7 * ${OVERSTOCK_WEEKS}) THEN 'Current stock exceeds 12-week consumption projection.'
                        ELSE NULL
                    END
                FROM consumption_stats cs
                WHERE rm.company_id = cs.company_id AND rm.raw_material_id = cs.raw_material_id;
            `;
            await client.query(rmScanQuery, [companyId]);

            // 1.1 UPDATE FINISHED GOODS INTEGRITY
            const fgScanQuery = `
                UPDATE finished_products
                SET 
                    updated_at = NOW()
                WHERE company_id = $1;
                -- Placeholder for more complex FG integrity if needed (e.g. Sales velocity vs Stock)
            `;
            await client.query(fgScanQuery, [companyId]);

            // 2. SCAN PRODUCTION MATERIAL SHORTAGES (BOM Breakdown)
            const shortageRes = await client.query(`
                WITH active_needs AS (
                    SELECT 
                        p.company_id,
                        comp->>'part_number' as material_id,
                        SUM((comp->>'quantity')::numeric) as total_needed
                    FROM projects p
                    CROSS JOIN jsonb_array_elements(p.linked_products) as prod
                    JOIN boms b ON p.company_id = b.company_id AND (b.product_id = prod->>'product_id' OR b.product_code = prod->>'sku')
                    CROSS JOIN jsonb_array_elements(b.components) as comp
                    WHERE p.company_id = $1 AND p.status NOT IN ('completed', 'cancelled')
                    GROUP BY p.company_id, material_id
                ),
                shortages AS (
                    SELECT 
                        an.material_id,
                        rm.name,
                        an.total_needed - rm.current_stock as gap,
                        s.avg_lead_time_days
                    FROM active_needs an
                    JOIN raw_materials rm ON an.company_id = rm.company_id AND an.material_id = rm.raw_material_id
                    LEFT JOIN suppliers s ON rm.company_id = s.company_id AND rm.supplier_id = s.supplier_id
                    WHERE an.total_needed > rm.current_stock
                )
                SELECT * FROM shortages;
            `, [companyId]);

            // 3. SCAN MACHINE FAILURE PROBABILITY (Maintenance Frequency)
            const machineRes = await client.query(`
                SELECT 
                    tm.asset_id, tm.name, 
                    COUNT(mr.id) as repair_count,
                    tm.next_maintenance_date
                FROM tools_machinery tm
                LEFT JOIN maintenance_records mr ON tm.company_id = mr.company_id 
                    AND tm.asset_id = mr.related_id 
                    AND mr.maintenance_date > CURRENT_DATE - INTERVAL '90 days'
                WHERE tm.company_id = $1
                GROUP BY tm.asset_id, tm.name, tm.next_maintenance_date
                HAVING COUNT(mr.id) >= 3 OR tm.next_maintenance_date < CURRENT_DATE;
            `, [companyId]);

            // 4. PREPARE CORE METRICS
            const [stockSummary] = (await client.query(`
                SELECT 
                    COUNT(*) FILTER (WHERE stock_integrity_status = 'Low Stock') as low_stock_count,
                    COUNT(*) FILTER (WHERE stock_integrity_status = 'Overstocked') as overstock_count,
                    SUM(current_stock * cost_price) FILTER (WHERE stock_integrity_status = 'Slow-moving') as trapped_capital
                FROM raw_materials WHERE company_id = $1
            `, [companyId])).rows;

            const metrics = {
                criticalShortages: shortageRes.rowCount,
                maintenanceRisks: machineRes.rowCount,
                lowStockRM: parseInt(stockSummary.low_stock_count || 0),
                overstockRM: parseInt(stockSummary.overstock_count || 0),
                trappedCapital: parseFloat(stockSummary.trapped_capital || 0)
            };

            const anomalies = [];

            // Populate Anomalies (The "Words" for AI)
            shortageRes.rows.forEach(s => {
                anomalies.push(`Production Shortage: ${s.name} needs ${s.gap} more units. Supplier lead time: ${s.avg_lead_time_days} days.`);
            });

            machineRes.rows.forEach(m => {
                if (m.next_maintenance_date < new Date()) {
                    anomalies.push(`Machine Overdue: ${m.name} maintenance overdue since ${m.next_maintenance_date.toISOString().split('T')[0]}.`);
                } else if (m.repair_count >= 3) {
                    anomalies.push(`Failure Risk: ${m.name} had ${m.repair_count} repairs in 90 days. High probability of stoppage.`);
                }
            });

            if (metrics.trappedCapital > 50000) {
                anomalies.push(`Excess Waste: $${metrics.trappedCapital.toLocaleString()} trapped in non-moving raw materials.`);
            }

            // 5. SAVE SNAPSHOT
            await client.query(`
                INSERT INTO inventory_operational_snapshots (company_id, snapshot_date, metrics, anomalies)
                VALUES ($1, CURRENT_DATE, $2, $3)
                ON CONFLICT (company_id, snapshot_date) DO UPDATE 
                SET metrics = EXCLUDED.metrics, anomalies = EXCLUDED.anomalies, created_at = NOW()
            `, [companyId, JSON.stringify(metrics), anomalies]);

            await client.query('COMMIT');
        }

        logger.info('[InventoryJob] Strategic Factory Snapshot completed.');

    } catch (error) {
        logger.error('[InventoryJob] Audit failed:', error);
    } finally {
        if (client) client.release();
    }
});
