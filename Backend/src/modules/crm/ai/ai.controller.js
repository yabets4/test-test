import ActionGenerator from './action.generator.js';
import LeadIntelligenceGenerator from './leadIntelligence.generator.js';
import pool from '../../../loaders/db.loader.js';
import { ok, error } from '../../../utils/apiResponse.js';

export const AIController = {
    /**
     * Get strategic intelligence for a lead
     */
    async getLeadIntelligence(req, res, next) {
        try {
            const { company_id } = req.auth;
            const { lead_id } = req.params;

            const intelligence = await LeadIntelligenceGenerator.analyze(company_id, lead_id);
            if (!intelligence) {
                return error(res, 'Lead not found', 404);
            }

            return ok(res, intelligence);
        } catch (err) {
            next(err);
        }
    },
    /**
     * Get the daily morning brief for a user
     */
    async getMorningBrief(req, res, next) {
        try {
            const { company_id, user_id } = req.auth;
            const today = new Date().toISOString().split('T')[0];

            // 1. Check for cached brief
            const cacheRes = await pool.query(
                `SELECT * FROM morning_briefs 
                 WHERE company_id = $1 AND brief_date = $2`,
                [company_id, today]
            );

            if (cacheRes.rowCount > 0) {
                return ok(res, cacheRes.rows[0]);
            }

            // 2. If not found, return a default/empty state (or trigger generation)
            // For now, let's return a placeholder that will be filled by the job
            return ok(res, null);
        } catch (err) {
            next(err);
        }
    },

    /**
     * Get profit strategy for a specific quote (Strategic Revenue Engine)
     */
    async getProfitStrategy(req, res, next) {
        try {
            const { company_id } = req.auth;
            const { quote_id } = req.params;
            const AIEngine = (await import('./ai.engine.js')).default;

            // 1. Fetch quote details with linked entity IDs
            const quoteRes = await pool.query(
                `SELECT quote_id, total_amount, estimated_material_cost, estimated_labor_cost, estimated_overhead, 
                        service_inquired, customer_id, lead_id, opportunity_id, internal_margin_percent, legal_terms as notes
                 FROM quotes WHERE company_id = $1 AND quote_id = $2`,
                [company_id, quote_id]
            );

            if (quoteRes.rowCount === 0) {
                return error(res, 'Quote not found', 404);
            }

            const quote = quoteRes.rows[0];
            const price = parseFloat(quote.total_amount || 0);
            const total_cost = parseFloat(quote.estimated_material_cost || 0) +
                parseFloat(quote.estimated_labor_cost || 0) +
                parseFloat(quote.estimated_overhead || 0);
            const current_margin = price > 0 ? ((price - total_cost) / price) * 100 : 0;
            const current_profit = price - total_cost;

            // 2. Build Rich Context (Customer/Lead/Market)
            let context = {
                entity_label: quote.customer_id ? 'Customer' : 'Lead',
                business_type: 'Unknown', // Individual or Company
                past_orders: 0,
                clv: 0,
                aov: 0,
                payment_score: 85,
                urgency: 'Normal',
                probability: 50,
                competitor_flag: quote.notes?.toLowerCase().includes('competitor') || false,
                volatility_flag: (quote.estimated_material_cost > (total_cost * 0.6))
            };

            // Unified Identity Resolution (Lead -> Customer Flow)
            let targetCustomerId = quote.customer_id;
            let targetLeadId = quote.lead_id;

            // If it's a lead, check if they are already converted to a customer for history
            if (targetLeadId) {
                const leadBase = await pool.query(
                    `SELECT lead_type, customer_id FROM leads WHERE company_id = $1 AND lead_id = $2`,
                    [company_id, targetLeadId]
                );
                if (leadBase.rowCount > 0) {
                    context.business_type = leadBase.rows[0].lead_type;
                    if (!targetCustomerId) targetCustomerId = leadBase.rows[0].customer_id;
                }

                const leadProfile = await pool.query(
                    `SELECT priority, lead_score FROM leads_profile WHERE company_id = $1 AND lead_id = $2`,
                    [company_id, targetLeadId]
                );
                if (leadProfile.rowCount > 0) {
                    context.urgency = leadProfile.rows[0].priority || context.urgency;
                    context.probability = leadProfile.rows[0].lead_score || context.probability;
                }
            }

            // Fetch Customer History & Profile if we have an ID
            if (targetCustomerId) {
                const customerProfile = await pool.query(
                    `SELECT customer_type FROM customer_profiles WHERE company_id = $1 AND customer_id = $2`,
                    [company_id, targetCustomerId]
                );
                if (customerProfile.rowCount > 0) {
                    context.business_type = customerProfile.rows[0].customer_type || context.business_type;
                }

                const ordersRes = await pool.query(
                    `SELECT COUNT(*) as count, SUM(total_amount) as total 
                     FROM orders WHERE company_id = $1 AND customer_id = $2 AND status = 'Completed'`,
                    [company_id, targetCustomerId]
                );
                context.past_orders = parseInt(ordersRes.rows[0]?.count || 0);
                context.clv = parseFloat(ordersRes.rows[0]?.total || 0);
                context.aov = context.past_orders > 0 ? context.clv / context.past_orders : 0;
            }

            // 3. Fetch Items
            const itemsRes = await pool.query(
                `SELECT product_name, quantity, unit_price FROM quote_items WHERE company_id = $1 AND quote_id = $2`,
                [company_id, quote_id]
            );
            const itemsText = itemsRes.rows.map(it => `- ${it.product_name} x${it.quantity} @ ${it.unit_price}`).join('\n');

            // 4. Invoke LLM with Full Autonomy
            const ai = new AIEngine(company_id);
            const systemPrompt = `You are the Strategic Revenue Engine, an autonomous business philosopher and profit yield optimizer.
Do NOT limit your thinking to simple margin percentage. You are a business owner.
Analyze the provided context and make a high-stakes decision on pricing strategy.

OPPORTUNITIES:
- Consider Customer Lifetime Value (CLV). A low-margin deal today might secure ETB 1M in recurring B2B work.
- Consider Market Reality. If competitor pressure is high or it's a new lead, you might choose to aggressive pricing.
- Consider Individual vs Company. Companies usually have higher volume potential but more complex procurement.
- Consider Volatility. If material costs are risky, protect the downside.

STRATEGY TYPES: 
"Premium Adjustment" (Yield-focused), 
"Stability Path" (Benchmark alignment), 
"Risk Management" (Downside protection), 
"Accelerate Close" (Incentive-driven), 
"Strategic Entry" (Long-term conquest pricing).

You have full freedom to choose THE best path for the company's growth.

Return ONLY JSON:
{
  "suggested_margin": number (float),
  "strategy_type": "string",
  "reason": "1-2 sentence high-signal strategic insight"
}`;

            const userPrompt = `
BUSINESS CONTEXT:
- Target Entity: ${context.entity_label} (${context.business_type || 'null'})
- Lifetime Value (CLV): ETB ${context.clv || 0}
- Deal Frequency: ${context.past_orders} completed orders
- Urgency: ${context.urgency}
- Success Probability: ${context.probability}%
- Known Competitor Interest: ${context.competitor_flag}
- Volatile Cost Structure: ${context.volatility_flag}

QUOTE AUDIT:
- Primary Service: ${quote.service_inquired || 'null'}
- Line Items:
${itemsText || 'No items listed'}

COSTS & CURRENT POSITION:
- Total Cost (COGS): ETB ${total_cost}
- Quotation Price: ETB ${price}
- Current Margin: ${current_margin.toFixed(2)}%
`;

            let aiResult = {
                suggested_margin: current_margin < 25 ? 30 : current_margin,
                strategy_type: 'Stability Path',
                reason: 'Maintaining current healthy margin levels based on baseline benchmarks.'
            };

            try {
                const aiRes = await ai.complete(systemPrompt, userPrompt);
                const cleaned = aiRes.replace(/```json/g, '').replace(/```/g, '').trim();
                const parsed = JSON.parse(cleaned);
                if (parsed.suggested_margin !== undefined) aiResult = parsed;
            } catch (err) {
                console.error('[Revenue Engine] AI Error:', err.message);
            }

            // 5. Deterministic Backend Calculations
            const sugg_margin = parseFloat(aiResult.suggested_margin);
            const suggested_price = total_cost / (1 - (sugg_margin / 100));
            const suggested_profit = suggested_price - total_cost;
            const profit_delta = suggested_profit - current_profit;

            const finalStrategy = {
                ...aiResult,
                current_margin: current_margin.toFixed(1),
                current_profit,
                suggested_price,
                suggested_profit,
                profit_delta,
                context
            };

            return ok(res, finalStrategy);
        } catch (err) {
            next(err);
        }
    },

    /**
     * Get active revenue actions for a user
     */
    async getActions(req, res, next) {
        try {
            const { company_id } = req.auth;
            const { employee_id } = req.auth; // Assuming same as user_id or linked

            const result = await pool.query(
                `SELECT * FROM revenue_actions 
                 WHERE company_id = $1 AND status = 'pending'
                 ORDER BY erv_score DESC`,
                [company_id]
            );

            return ok(res, result.rows);
        } catch (err) {
            next(err);
        }
    },

    /**
     * Manually trigger action generation
     */
    async refreshActions(req, res, next) {
        try {
            const { company_id } = req.auth;
            const created = await ActionGenerator.generateAllActions(company_id);
            return ok(res, { message: 'Actions refreshed', created });
        } catch (err) {
            next(err);
        }
    },

    /**
     * Mark action as complete
     */
    async completeAction(req, res, next) {
        try {
            const { company_id } = req.auth;
            const { id } = req.params;
            const { outcome_type, notes, revenue_result } = req.body;

            await pool.query('BEGIN');

            const updateRes = await pool.query(
                `UPDATE revenue_actions 
                 SET status = 'completed', completed_at = NOW()
                 WHERE id = $1 AND company_id = $2
                 RETURNING *`,
                [id, company_id]
            );

            if (updateRes.rowCount === 0) {
                await pool.query('ROLLBACK');
                return error(res, 'Action not found', 404);
            }

            await pool.query(
                `INSERT INTO revenue_action_outcomes (
                    action_id, company_id, outcome_type, notes, revenue_result, recorded_by
                ) VALUES ($1, $2, $3, $4, $5, $6)`,
                [id, company_id, outcome_type, notes, revenue_result, req.auth.user_id]
            );

            await pool.query('COMMIT');

            return ok(res, { message: 'Action completed' });
        } catch (err) {
            await pool.query('ROLLBACK');
            next(err);
        }
    },

    /**
     * Dismiss or snooze an action
     */
    async dismissAction(req, res, next) {
        try {
            const { company_id } = req.auth;
            const { id } = req.params;
            const { status, dismissed_reason, snooze_hours } = req.body;

            let updateSql = `UPDATE revenue_actions SET status = $1, updated_at = NOW()`;
            const params = [status, id, company_id];

            if (status === 'snoozed' && snooze_hours) {
                updateSql += `, snoozed_until = NOW() + INTERVAL '$4 hours'`;
                params.push(snooze_hours);
            } else if (status === 'dismissed') {
                updateSql += `, dismissed_at = NOW(), dismissed_reason = $4`;
                params.push(dismissed_reason);
            }

            updateSql += ` WHERE id = $2 AND company_id = $3`;

            await pool.query(updateSql, params);

            return ok(res, { message: `Action ${status}` });
        } catch (err) {
            next(err);
        }
    }
};

export default AIController;
