import { PricingModel } from './pricing.model.js';
import { BOMModel } from '../bom/bom.model.js';
import { CostingModel } from './costing.model.js';
import { RawMaterialsModel } from '../../inventory/raw material/rawMaterial.model.js';

export const PricingService = {
    /** aggregated cost calculation for a product */
    async calculateTrueCost(companyId, productId) {
        // 1. Get the primary BOM for the product
        const boms = await BOMModel.findAll(companyId, productId);
        if (!boms || boms.length === 0) {
            console.warn(`No BOM found for product ${productId}. Using zero cost.`);
            return { total_cost: 0, breakdown: { materials: 0, labor: 0, overhead: 0, waste: 0 } };
        }

        // Use the most recent BOM
        const bom = await BOMModel.findById(companyId, boms[0].bom_id);
        const components = bom.components || [];

        // 2. Aggregate Material Costs (Live costs if linked to Raw Materials)
        let materialCost = 0;
        const allMaterials = await RawMaterialsModel.findAll(companyId);
        const materialMap = allMaterials.reduce((map, rm) => {
            // 'avg_cost' is the live FIFO-weighted price from raw_material_batches
            map[rm.raw_material_id] = Number(rm.avg_cost || rm.cost_price || 0);
            return map;
        }, {});

        for (const comp of components) {
            const rawMaterialId = comp.meta?.raw_material_id || comp.id; // Fallback to id if it's an RM ID
            const livePrice = materialMap[rawMaterialId];

            const unitCost = livePrice !== undefined ? livePrice : Number(comp.cost || 0);
            materialCost += (unitCost * Number(comp.quantity || 1));
        }

        // 3. Aggregate Labor & Overheads
        const costingRules = await CostingModel.findRules(companyId, { status: 'Active' });
        let laborCost = 0;
        let overheadCost = 0;

        // Only apply "Standard" or "Global" defaults if they aren't meant to be summed
        // In this implementation, we take the FIRST active rule of each type as the baseline
        // unless a more specific logic (like category matching) is implemented later.
        const laborRule = costingRules.find(r => r.type === 'labor');
        const overheadRule = costingRules.find(r => r.type === 'overhead');

        laborCost = laborRule ? Number(laborRule.rate || 0) : 0;
        overheadCost = overheadRule ? Number(overheadRule.rate || 0) : 0;

        // 4. Waste Factor
        // Fetch waste rule if configured, else default to 5% (0.05)
        const wasteRule = costingRules.find(r => r.type === 'waste');
        const wasteFactor = wasteRule && wasteRule.waste_factor != null ? Number(wasteRule.waste_factor) : 0.05;
        const wasteCost = (materialCost * wasteFactor);

        const totalCost = materialCost + laborCost + overheadCost + wasteCost;

        return {
            total_cost: totalCost,
            breakdown: {
                materials: materialCost,
                labor: laborCost,
                overhead: overheadCost,
                waste: wasteCost
            },
            bom_id: bom.bom_id
        };
    },

    /** Calculate delay and QC penalties for a project */
    async calculatePenalties(companyId, projectData) {
        const costingRules = await CostingModel.findRules(companyId, { status: 'Active' });

        let totalDelayPenalty = 0;
        let totalQCPenalty = 0;

        const penaltyRule = costingRules.find(r => r.delay_penalty_per_day > 0 || r.qc_failure_penalty > 0);

        if (penaltyRule) {
            if (projectData.days_overdue && projectData.days_overdue > 0) {
                totalDelayPenalty = projectData.days_overdue * Number(penaltyRule.delay_penalty_per_day || 0);
            }
            if (projectData.qc_failures && projectData.qc_failures > 0) {
                totalQCPenalty = projectData.qc_failures * Number(penaltyRule.qc_failure_penalty || 0);
            }
        }

        return {
            delay_penalty: totalDelayPenalty,
            qc_penalty: totalQCPenalty,
            total_penalty: totalDelayPenalty + totalQCPenalty
        };
    },

    /** Validate a quote's margin */
    async validateQuoteMargin(companyId, quoteData) {
        const {
            items = [],
            discount_percent = 0,
            coupon_discount_amount = 0,
            estimated_labor_cost = 0,
            estimated_overhead = 0,
            estimated_material_cost = 0
        } = quoteData;

        let totalCalculatedCost = 0;
        let totalSalePrice = 0;
        const resultBreakdown = { materials: 0, labor: 0, overhead: 0, waste: 0, commission: 0 };

        for (const item of items) {
            const qty = Number(item.quantity || 1);
            let itemMaterialsCost = 0;
            let itemLaborCost = 0;
            let itemOverheadCost = 0;
            let itemWasteCost = 0;

            // If item has a product_id, calculate its true cost metadata
            if (item.product_id) {
                const costData = await this.calculateTrueCost(companyId, item.product_id);

                // Material Costs: If manual material override is provided, we ignore BOM materials for this audit
                // to treat the manual entry as the single baseline.
                if (Number(estimated_material_cost) <= 0) {
                    itemMaterialsCost = costData.breakdown.materials;
                }

                // Labor/Overhead: Same "Override" logic. If project-level manual costs are provided,
                // we assume they encompass the labor for all items, so we clear the per-product automatic rates.
                if (Number(estimated_labor_cost) <= 0) {
                    itemLaborCost = costData.breakdown.labor;
                }

                if (Number(estimated_overhead) <= 0) {
                    itemOverheadCost = costData.breakdown.overhead;
                }

                if (Number(estimated_material_cost) <= 0) {
                    itemWasteCost = costData.breakdown.waste;
                } else {
                    itemWasteCost = 0;
                }
            } else {
                // Fallback for custom items (30% assumed margin) if no manual overrides
                if (Number(estimated_material_cost) <= 0 && Number(estimated_labor_cost) <= 0) {
                    const assumedCost = Number(item.unit_price || 0) * 0.7;
                    itemMaterialsCost = assumedCost;
                }
            }

            const itemTotalCost = itemMaterialsCost + itemLaborCost + itemOverheadCost + itemWasteCost;

            // Only add per-unit costs here. Global overrides are added once below.
            totalCalculatedCost += (itemTotalCost * qty);
            resultBreakdown.materials += (itemMaterialsCost * qty);
            resultBreakdown.labor += (itemLaborCost * qty);
            resultBreakdown.overhead += (itemOverheadCost * qty);
            resultBreakdown.waste += (itemWasteCost * qty);

            totalSalePrice += (Number(item.unit_price || 0) * qty);
        }

        // Apply Project-Level Precision Pricing Overrides (Added ONCE to the total)
        if (Number(estimated_labor_cost) > 0) {
            totalCalculatedCost += Number(estimated_labor_cost);
            resultBreakdown.labor += Number(estimated_labor_cost);
        }
        if (Number(estimated_overhead) > 0) {
            totalCalculatedCost += Number(estimated_overhead);
            resultBreakdown.overhead += Number(estimated_overhead);
        }
        if (Number(estimated_material_cost) > 0) {
            totalCalculatedCost += Number(estimated_material_cost);
            resultBreakdown.materials += Number(estimated_material_cost);
        }

        // --- SYNCHRONIZE WITH FRONTEND UI CALCULATION ---
        // 1. Calculate the base for markup (Mirroring UI's calculateFinalPrice logic)
        // totalSalePrice here corresponds to UI's 'subtotal'
        // Precision Overrides are added to get the totalBaseCost
        const UI_totalBaseCost = totalSalePrice + (Number(estimated_labor_cost) || 0) + (Number(estimated_overhead) || 0) + (Number(estimated_material_cost) || 0);

        // 2. Apply Strategic Discount
        const discountRate = Number(discount_percent) / 100;
        const UI_strategicDiscount = UI_totalBaseCost * discountRate;

        // 3. Subtract discounts to get net price before markup (Mirroring UI's 'netAmount')
        const UI_netAmount = Math.max(0, UI_totalBaseCost - UI_strategicDiscount - Number(coupon_discount_amount));

        // 4. Apply Targeted Profit Margin Markup
        const marginRate = Number(quoteData.estimated_profit_margin || 0) / 100;
        const marginMarkupAmount = UI_netAmount * marginRate;
        const netSalePrice = UI_netAmount + marginMarkupAmount;

        // --- AUDIT RESULTS ---
        const marginAmount = netSalePrice - totalCalculatedCost;
        const marginPercent = netSalePrice > 0 ? (marginAmount / netSalePrice) * 100 : 0;

        // Fetch applicable margin rules (LEGACY: Removed per user request to use pure AI)
        // const rules = await PricingModel.findMarginRules(companyId);

        let status = 'Healthy';
        let ai_insight = "Margin is within healthy parameters.";
        let recommendation = "No action needed.";
        let risk_level = "Low";
        let strategy_type = 'Stability Path';

        // --- STRATEGIC REVENUE ENGINE (LLM ADVISOR) ---
        try {
            const AIEngine = (await import('../../crm/ai/ai.engine.js')).default;
            const pool = (await import('../../../loaders/db.loader.js')).default;
            const ai = new AIEngine(companyId);

            // Build Context for LLM
            let context = {
                entity_label: quoteData.customer_id ? 'Customer' : 'Lead',
                business_type: 'Unknown',
                clv: 0,
                past_orders: 0,
                urgency: 'Normal',
                probability: 50
            };

            const targetCustomerId = quoteData.customer_id;
            const targetLeadId = quoteData.lead_id;

            if (targetLeadId) {
                const leadBase = await pool.query(
                    `SELECT lead_type, customer_id FROM leads WHERE company_id = $1 AND lead_id = $2`,
                    [companyId, targetLeadId]
                );
                if (leadBase.rowCount > 0) {
                    context.business_type = leadBase.rows[0].lead_type;
                }
                const leadProfile = await pool.query(
                    `SELECT priority, lead_score FROM leads_profile WHERE company_id = $1 AND lead_id = $2`,
                    [companyId, targetLeadId]
                );
                if (leadProfile.rowCount > 0) {
                    context.urgency = leadProfile.rows[0].priority || 'Normal';
                    context.probability = leadProfile.rows[0].lead_score || 50;
                }
            }

            if (targetCustomerId) {
                const customerProfile = await pool.query(
                    `SELECT customer_type FROM customer_profiles WHERE company_id = $1 AND customer_id = $2`,
                    [companyId, targetCustomerId]
                );
                if (customerProfile.rowCount > 0) {
                    context.business_type = customerProfile.rows[0].customer_type || context.business_type;
                }
                const ordersRes = await pool.query(
                    `SELECT COUNT(*) as count, SUM(total_amount) as total 
                     FROM orders WHERE company_id = $1 AND customer_id = $2 AND status = 'Completed'`,
                    [companyId, targetCustomerId]
                );
                context.clv = parseFloat(ordersRes.rows[0]?.total || 0);
                context.past_orders = parseInt(ordersRes.rows[0]?.count || 0);
            }

            const systemPrompt = `You are the Strategic Revenue Engine. Analyze this UNSAVED quote.
Provide a high-signal strategic yield recommendation.
Strategy Types: "Premium Adjustment", "Stability Path", "Risk Management", "Accelerate Close", "Strategic Entry".
Return JSON: {"suggested_margin": number, "strategy_type": "string", "reason": "1-2 sentences"}`;

            const itemsText = items.map(it => `- ${it.name || 'Product'} x${it.quantity} @ ${it.unit_price}`).join('\n');
            const userPrompt = `
PRE-SAVE AUDIT:
- Target: ${context.entity_label} (${context.business_type})
- Service: ${quoteData.service_inquired || 'N/A'}
- History: ${context.past_orders} deals, ETB ${context.clv} CLV
- Probability: ${context.probability}% | Urgency: ${context.urgency}
- Costs (COGS): ETB ${totalCalculatedCost}
- Current Quotation: ETB ${netSalePrice}
- Current Margin: ${marginPercent.toFixed(2)}%
- Items:
${itemsText}`;

            const aiRes = await ai.complete(systemPrompt, userPrompt);
            const cleaned = aiRes.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsed = JSON.parse(cleaned);

            if (parsed.reason) {
                ai_insight = parsed.reason;
                strategy_type = parsed.strategy_type;
                recommendation = `Target Margin: ${parsed.suggested_margin}%`;
            }
        } catch (err) {
            console.error('[Pricing Service] AI Advisor Error:', err.message);
            // Fallback to basic heuristics if AI fails
            if (marginPercent < 15) {
                status = 'Critical';
                risk_level = "High";
                ai_insight = `⚠️ **Critical Margin Alert**: Your margin is ${marginPercent.toFixed(1)}%, which is below the safe threshold of 15%.`;
            }
        }

        return {
            quote_total: netSalePrice,
            calculated_cost: totalCalculatedCost,
            margin_amount: marginAmount,
            margin_percent: marginPercent,
            status,
            risk_level,
            ai_insight,
            strategy_type,
            recommendation,
            breakdown: resultBreakdown,
            requires_approval: status === 'Critical'
        };
    },

    /** Audit and persist margin data for a quote */
    async auditQuote(companyId, quote) {
        try {
            const auditData = await this.validateQuoteMargin(companyId, quote);
            await PricingModel.createMarginAudit(companyId, {
                quote_id: quote.quote_id,
                version: quote.version || 1,
                ...auditData
            });
            return auditData;
        } catch (err) {
            console.error('PricingService.auditQuote failed:', err);
            return null;
        }
    },

    /**
     * UPGRADE 4: Recalculates the actual profit margin of a project based on real FIFO consumption.
     */
    async recalculateProjectActualMargin(companyId, projectId, client = pool) {
        const q = `
            SELECT budget, actual_labor_cost, actual_material_cost, actual_overhead_cost
            FROM projects 
            WHERE company_id = $1 AND project_id = $2
        `;
        const { rows } = await client.query(q, [companyId, projectId]);
        if (rows.length === 0) return;

        const p = rows[0];
        const totalActualCost = Number(p.actual_labor_cost || 0) + Number(p.actual_material_cost || 0) + Number(p.actual_overhead_cost || 0);

        let actualMarginPercent = 0;
        if (Number(p.budget) > 0) {
            actualMarginPercent = ((Number(p.budget) - totalActualCost) / Number(p.budget)) * 100;
        }

        await client.query(
            `UPDATE projects SET actual_margin_percent = $3 WHERE company_id = $1 AND project_id = $2`,
            [companyId, projectId, actualMarginPercent]
        );

        // Alert if margin is dangerously low (< 10%)
        if (actualMarginPercent < 10 && Number(p.budget) > 0) {
            const alertMsg = `Margin Alert: Project ${projectId} margin dropped to ${actualMarginPercent.toFixed(2)}% after material consumption.`;
            await client.query(
                `INSERT INTO financial_ai_logs (company_id, event_type, context_snapshot, recommendation_text)
                  VALUES ($1, 'margin_warning', $2, $3)`,
                [companyId, JSON.stringify({ projectId, actualMarginPercent, totalActualCost }), alertMsg]
            );
        }
    },

    /**
     * UPGRADE 5: Auto-repricing / Cost Change Alert.
     * Triggered when a new batch arrives with a higher/lower price than the current average.
     */
    async handleCostChange(companyId, materialId, newUnitCost) {
        const { rows: affectedBoms } = await pool.query(
            `SELECT DISTINCT b.bom_id, b.product_id, p.product_name
             FROM boms b
             JOIN bom_components bc ON b.bom_id = bc.bom_id AND b.company_id = bc.company_id
             JOIN products p ON b.product_id = p.product_id AND b.company_id = p.company_id
             WHERE b.company_id = $1 AND (bc.component_id = $2 OR LOWER(bc.name) = (SELECT LOWER(name) FROM raw_materials WHERE raw_material_id = $2))`,
            [companyId, materialId]
        );

        for (const bom of affectedBoms) {
            const oldCost = await this.calculateTrueCost(companyId, bom.product_id);
            // The calculateTrueCost logic already uses the latest avg_cost, so we just check if it's shifted.

            const msg = `Cost Alert: Primary material for "${bom.product_name}" changed. Estimated production cost is now ETB ${oldCost.total_cost.toFixed(2)}. Suggest reviewing sales price.`;
            await pool.query(
                `INSERT INTO financial_ai_logs (company_id, event_type, context_snapshot, recommendation_text)
                 VALUES ($1, 'cost_recalculation', $2, $3)`,
                [companyId, JSON.stringify({ bom_id: bom.bom_id, materialId, newUnitCost, newTotalCost: oldCost.total_cost }), msg]
            );
        }
    }
};
