import pool from '../../../../loaders/db.loader.js';
import AIEngine from '../../../crm/ai/ai.engine.js';
import logger from '../../../../config/logger.config.js';

export const AiCooStrategyGenerator = {
    /**
     * Generates strategic COO recommendations using Gemini/AI
     * This is called by the controller to ensure live analysis using background context (snapshots)
     */
    async generateStrategicRecommendations(companyId) {
        logger.info(`[AI COO Generator] Generating live strategies for company ${companyId}`);

        try {
            const ai = new AIEngine(companyId);

            // 1. Fetch Latest Snapshot (The "Numbers and Words" from the background job)
            const snapshotRes = await pool.query(`
                SELECT metrics, anomalies, snapshot_date 
                FROM inventory_operational_snapshots 
                WHERE company_id = $1 
                ORDER BY snapshot_date DESC LIMIT 1
            `, [companyId]);

            const snapshot = snapshotRes.rows[0] || { metrics: {}, anomalies: [] };

            // 2. Fetch Live Delta (Batch-Aware Financial Intelligence)
            const [stockRes, maintRes] = await Promise.all([
                pool.query(`
                    SELECT 
                        rm.name, 
                        SUM(rb.quantity_available - rb.quantity_reserved) AS free_stock,
                        rm.reorder_point,
                        SUM(CASE WHEN rb.expiry_date < CURRENT_DATE + INTERVAL '30 days' THEN rb.quantity_available * rb.unit_cost ELSE 0 END) AS expiring_value,
                        SUM(CASE WHEN rb.status = 'quarantine' THEN rb.quantity_available * rb.unit_cost ELSE 0 END) AS quarantined_value
                    FROM raw_material_batches rb
                    JOIN raw_materials rm USING (company_id, raw_material_id)
                    WHERE rb.company_id = $1 AND rb.status != 'depleted'
                    GROUP BY rm.name, rm.reorder_point
                    HAVING SUM(rb.quantity_available - rb.quantity_reserved) <= rm.reorder_point
                       OR SUM(CASE WHEN rb.expiry_date < CURRENT_DATE + INTERVAL '30 days' THEN 1 ELSE 0 END) > 0
                    LIMIT 5
                `, [companyId]),
                pool.query(`
                    SELECT name, next_maintenance_date, status
                    FROM tools_machinery
                    WHERE company_id = $1 AND next_maintenance_date < CURRENT_DATE + INTERVAL '1 day'
                    LIMIT 3
                `, [companyId])
            ]);

            const liveContext = {
                batchFinancialAlerts: stockRes.rows, // contains free_stock / reorder / expiring_value
                urgentMaintenance: maintRes.rows
            };

            // 3. Build the AI Context
            const systemPrompt = `You are the AI "Chief Operations Officer" (COO).
You analyze live batch-level inventory data and operational snapshots to maintain a "Zero-Waste Factory".

FINANCIAL INTELLIGENCE:
- You reason over "Capital Distribution" (Active vs Reserved vs Quarantined value).
- "Expiring Value": If stock worth $X is expiring in 30 days, prioritize "Discount" or "Production Switch".
- "Free Stock": Reorder point is hit when quantity_available - quantity_reserved <= threshold.

CORE RESPONSIBILITIES:
- Production Flow: If anomalies show BOM shortages or reorder points hit, prioritize "Reorder".
- Asset Reliability: recommendation "Maintenance" or "Backup" strategies.
- Capital Efficiency: If "Trapped Capital" (Quarantined/Aging) is high, suggest "Liquidation" or "QC Review".

Return ONLY a JSON object:
{
  "recommendations": [
    {
      "category": "Material" | "Production" | "Maintenance" | "Waste",
      "priority": "Critical" | "Warning" | "Info",
      "title": "Strategy Title",
      "description": "Insightful operational advice (1-2 sentences). Mention specific $ amounts if available.",
      "action_type": "Reorder" | "Reschedule" | "Maintenance" | "Discount",
      "impact_financial": number (Potential savings, recovery, or loss avoided in $)
    }
  ]
}`;

            const userPrompt = `
BACKGROUND CONTEXT:
- Snapshot Metrics: ${JSON.stringify(snapshot.metrics)}
- Historical Anomalies: ${snapshot.anomalies.join(', ')}

LIVE BATCH ALERTS (Capital at-risk):
${JSON.stringify(liveContext.batchFinancialAlerts)}

LIVE MAINTENANCE DELTA:
${JSON.stringify(liveContext.urgentMaintenance)}

MISSION: Provide the top strategic actions the factory owner should take RIGHT NOW. Focus on capital recovery and reorder safety.`;

            const aiResponse = await ai.complete(systemPrompt, userPrompt);
            const cleaned = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsed = JSON.parse(cleaned);

            if (!parsed.recommendations) throw new Error('Invalid AI response');

            return parsed.recommendations; // Return raw objects to controller

        } catch (err) {
            logger.error(`[AI COO Generator] Error: ${err.message}`);
            throw err; // Rethrow so controller can handle transaction rollback
        }
    }
};
