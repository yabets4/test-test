import pool from '../../../loaders/db.loader.js';
import ActionRanker from './action.ranker.js';
import AIEngine from './ai.engine.js';

export const ActionGenerator = {
    /**
     * Run all detectors for a company
     */
    async generateAllActions(companyId) {
        console.log(`[Action Generator] Running for company ${companyId}`);

        // 1. Clear/Expire stale actions
        await this._expireStaleActions(companyId);

        // 2. Run Detectors
        const actions = [];

        // Parallel execution of detectors
        const detectorResults = await Promise.all([
            this._detectHighValueLeads(companyId),
            this._detectExpiringQuotes(companyId),
            this._detectStaleFollowups(companyId),
            this._detectUrgentOpportunities(companyId)
        ]);

        detectorResults.forEach(batch => actions.push(...batch));

        // 3. Deduplicate & Save
        let created = 0;
        for (const actionData of actions) {
            const exists = await this._actionExists(companyId, actionData.entity_type, actionData.entity_id, actionData.action_type);
            if (!exists) {
                await this._saveAction(companyId, actionData);
                created++;
            }
        }

        return created;
    },

    /**
     * Trigger: High value leads with high conversion prob
     */
    async _detectHighValueLeads(companyId) {
        // Query leads with high score (>80) but no recent action
        const res = await pool.query(
            `SELECT l.lead_id, l.name, lp.lead_score, lp.service_requested
             FROM leads l
             JOIN leads_profile lp ON l.company_id = lp.company_id AND l.lead_id = lp.lead_id
             WHERE l.company_id = $1 
               AND lp.lead_score >= 80 
               AND lp.status NOT IN ('Converted', 'Closed')
             LIMIT 10`,
            [companyId]
        );

        return res.rows.map(lead => ({
            action_type: 'CALL_NOW',
            entity_type: 'Lead',
            entity_id: lead.lead_id,
            entity_name: lead.name,
            headline: `Call ${lead.name} right now`,
            reason: `High lead score (${lead.lead_score}) - looking for ${lead.service_requested}`,
            instruction: `Open the lead profile, review past notes about ${lead.service_requested}, and call to book an initial consultation.`,
            deal_value: 50000, // Placeholder - should ideally come from estimated value
            close_probability: lead.lead_score,
            urgency_level: 'high'
        }));
    },

    /**
     * Trigger: Quotes expiring in less than 3 days
     */
    async _detectExpiringQuotes(companyId) {
        const res = await pool.query(
            `SELECT quote_id, total_amount, expiration_date
             FROM quotes
             WHERE company_id = $1 
               AND status = 'Sent'
               AND expiration_date <= CURRENT_DATE + INTERVAL '3 days'
               AND expiration_date >= CURRENT_DATE`,
            [companyId]
        );

        return res.rows.map(quote => ({
            action_type: 'QUOTE_NUDGE',
            entity_type: 'Quote',
            entity_id: quote.quote_id,
            entity_name: quote.quote_id,
            headline: `Nudge customer for ${quote.quote_id}`,
            reason: `Quote for ETB ${quote.total_amount} expires in ${Math.ceil((new Date(quote.expiration_date) - new Date()) / (1000 * 60 * 60 * 24))} days`,
            instruction: `Send a quick follow-up message asking if they had a chance to review the terms before the quote expires.`,
            deal_value: parseFloat(quote.total_amount),
            close_probability: 60,
            urgency_level: 'critical'
        }));
    },

    /**
     * Trigger: Leads contacted > 3 days ago with no update
     */
    async _detectStaleFollowups(companyId) {
        const res = await pool.query(
            `SELECT l.lead_id, l.name, lp.updated_at
             FROM leads l
             JOIN leads_profile lp ON l.company_id = lp.company_id AND l.lead_id = lp.lead_id
             WHERE l.company_id = $1 
               AND lp.status = 'Contacted'
               AND lp.updated_at <= CURRENT_DATE - INTERVAL '3 days'
             LIMIT 10`,
            [companyId]
        );

        return res.rows.map(lead => ({
            action_type: 'FOLLOW_UP',
            entity_type: 'Lead',
            entity_id: lead.lead_id,
            entity_name: lead.name,
            headline: `Re-engage with ${lead.name}`,
            reason: `Last update was 3+ days ago. Deal is cooling off.`,
            instruction: `Check if they need any more information. Send a personalized follow-up script.`,
            deal_value: 30000,
            close_probability: 40,
            urgency_level: 'normal'
        }));
    },

    /**
     * Trigger: Opportunities stuck in same stage for > 7 days
     */
    async _detectUrgentOpportunities(companyId) {
        const res = await pool.query(
            `SELECT o.opportunity_id, o.title, o.status, o.expected_revenue, o.updated_at
             FROM opportunities o
             WHERE o.company_id = $1 
               AND o.status NOT IN ('Closed Won', 'Closed Lost')
               AND o.updated_at <= CURRENT_DATE - INTERVAL '7 days'
             LIMIT 5`,
            [companyId]
        );

        return res.rows.map(opp => ({
            action_type: 'DEAL_RESCUE',
            entity_type: 'Opportunity',
            entity_id: opp.opportunity_id,
            entity_name: opp.title,
            headline: `Rescue deal: ${opp.title}`,
            reason: `Stuck in "${opp.status}" for over a week. Risk of churn rising.`,
            instruction: `Review the current blockers for this project. Offer a technical strategy session or a limited-time incentive to move to the next stage.`,
            deal_value: parseFloat(opp.expected_revenue || 0),
            close_probability: 30, // Low because it's stuck
            urgency_level: 'critical'
        }));
    },

    async _actionExists(companyId, entityType, entityId, actionType) {
        const res = await pool.query(
            `SELECT 1 FROM revenue_actions 
             WHERE company_id = $1 AND entity_type = $2 AND entity_id = $3 AND action_type = $4 AND status = 'pending'`,
            [companyId, entityType, entityId, actionType]
        );
        return res.rowCount > 0;
    },

    async _saveAction(companyId, data) {
        const erv = ActionRanker.calculateERV({
            deal_value: data.deal_value,
            close_probability: data.close_probability,
            urgency_level: data.urgency_level
        });

        await pool.query(
            `INSERT INTO revenue_actions (
                company_id, action_type, entity_type, entity_id, entity_name,
                headline, reason, instruction, deal_value, close_probability, 
                urgency_level, erv_score
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
            [
                companyId, data.action_type, data.entity_type, data.entity_id, data.entity_name,
                data.headline, data.reason, data.instruction, data.deal_value, data.close_probability,
                data.urgency_level, erv
            ]
        );
    },

    async _expireStaleActions(companyId) {
        await pool.query(
            `UPDATE revenue_actions 
             SET status = 'expired'
             WHERE company_id = $1 AND status = 'pending' AND created_at < NOW() - INTERVAL '7 days'`,
            [companyId]
        );
    }
};

export default ActionGenerator;
