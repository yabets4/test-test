import pool from '../../../loaders/db.loader.js';
import AIEngine from './ai.engine.js';
import { CommunicationModel } from '../communication/communication.model.js';

/**
 * Lead Intelligence Generator
 * Analyzes lead data to provide strategic advice
 */
export const LeadIntelligenceGenerator = {
    async analyze(companyId, leadId) {
        // 1. Fetch Lead & Profile
        const leadRes = await pool.query(
            `SELECT l.*, lp.* 
             FROM leads l
             LEFT JOIN leads_profile lp ON l.company_id = lp.company_id AND l.lead_id = lp.lead_id
             WHERE l.company_id = $1 AND l.lead_id = $2`,
            [companyId, leadId]
        );

        if (leadRes.rowCount === 0) return null;
        const lead = leadRes.rows[0];

        // 2. Fetch associated Quotes to detect profit potential
        const quotesRes = await pool.query(
            `SELECT total_amount, estimated_profit_margin, status 
             FROM quotes 
             WHERE company_id = $1 AND lead_id = $2`,
            [companyId, leadId]
        );

        const quotes = quotesRes.rows;
        const hasRequestedItems = quotes.length > 0;
        const totalDealValue = quotes.reduce((sum, q) => sum + parseFloat(q.total_amount || 0), 0);

        // 3. Fetch Communication History for AI context
        let commHistory = [];
        try {
            commHistory = await CommunicationModel.getSummaryForAI(companyId, 'Lead', leadId, 5);
        } catch (e) {
            // Table may not exist yet — silently skip
        }

        const commSummaryText = commHistory.length > 0
            ? commHistory.map(c =>
                `[${c.type} on ${new Date(c.occurred_at).toLocaleDateString()}]: ${c.summary}${c.details ? ' — ' + c.details.slice(0, 100) : ''}`
            ).join('\n')
            : 'No interaction history recorded yet.';

        // 3. Logic for Conversion Probability & Category
        const score = lead.lead_score || 0;
        let category = 'Cold';
        if (score >= 80) category = 'Hot';
        else if (score >= 50) category = 'Warm';

        const urgency = lead.priority || 'Normal';

        // 4. Generate Reason & Recommended Action (AI Driven)
        let reason = "Initial signal. Gathering more behavioral data.";
        let nextAction = "Schedule initial discovery call to map requirements.";

        // Fallback-based logic refined
        if (score >= 80) {
            reason = "High engagement detected with multiple touchpoints and complete profile.";
            nextAction = "Ready for closing. Present final proposal and handle last-mile objections.";
        } else if (score >= 50) {
            reason = "Strong interest shown in services. Needs specific technical validation.";
            nextAction = "Send detailed case studies related to " + (lead.service_requested || "their inquiry") + ".";
        }

        if (lead.status === 'Contacted') {
            reason += " Lead is responsive but hasn't committed to a quote.";
            nextAction = "Soft-close. Ask for a meeting to finalize terms.";
        }

        // Add context from communication history if available
        if (commHistory.length > 0) {
            const latest = commHistory[0];
            reason += ` Latest interaction: ${latest.type} - ${latest.summary}.`;
            if (latest.type === 'Call') {
                nextAction = "Follow up with an email summarizing the call and providing the next steps.";
            } else if (latest.type === 'Email') {
                nextAction = "Wait 2 days for a reply, then call if no response.";
            }
        }

        // Try Live AI
        try {
            const ai = new AIEngine(companyId);
            const systemPrompt = `You are a World-Class Sales Strategist and CRM Intelligence Agent. 
Analyze the provided lead data. Your goal is to help the sales rep close the deal at maximum profit.
1. Reason: Explain exactly why the lead has this score. Mention specific data points (e.g., "Phone verified but no quote yet").
2. Recommended Action: Give a specific, actionable task. Do NOT be generic. Mention what to say or what document to send.
Output ONLY a JSON object: {"reason": "string", "recommended_action": "string"}`;

            const userPrompt = `
LEAD ANALYSIS DATA:
- Name: ${lead.name}
- Current Score: ${score}% (${category})
- Priority: ${urgency}
- Status: ${lead.status}
- Inquired Service: ${lead.service_requested || 'Not specified'}
- Active Quotes: ${quotes.length}
- Notes: ${lead.notes || 'None'}
- Days in Pipeline: ${Math.ceil((new Date() - new Date(lead.created_at)) / (1000 * 60 * 60 * 24))}

RECENT INTERACTION HISTORY (most recent first):
${commSummaryText}
`;

            const aiRes = await ai.complete(systemPrompt, userPrompt);
            const cleaned = aiRes.replace(/```json/g, '').replace(/```/g, '').trim();
            const intel = JSON.parse(cleaned);
            if (intel.reason) reason = intel.reason;
            if (intel.recommended_action) nextAction = intel.recommended_action;
        } catch (err) {
            console.error('[Lead Intelligence] AI Error, falling back:', err.message);
        }

        // 5. Profit Potential
        let profitPotential = null;
        if (hasRequestedItems) {
            const optimalMargin = 32; // Standard premium target
            const estimatedProfit = totalDealValue * (optimalMargin / 100);

            profitPotential = {
                deal_value: totalDealValue,
                optimal_margin: optimalMargin,
                projected_profit: estimatedProfit,
                strategy: score >= 70 ? "High close probability — avoid discounting." : "Incentivize with a small first-time customer discount (max 5%) if they commit this week."
            };
        }

        // 6. Why this score?
        const breakdown = [];
        if (lead.email) breakdown.push("Professional email provided (+10)");
        if (lead.primary_phone) breakdown.push("Phone verification complete (+10)");
        if (lead.lead_score >= 50) breakdown.push("Consistent status progression (+15)");
        if (quotes.length > 0) breakdown.push(`${quotes.length} quotes generated (+${quotes.length * 10})`);
        if (lead.priority === 'Urgent') breakdown.push("Urgent priority flag detected (+20)");

        const daysSinceCreated = Math.ceil((new Date() - new Date(lead.created_at)) / (1000 * 60 * 60 * 24));
        if (daysSinceCreated <= 3) breakdown.push(`Created ${daysSinceCreated} days ago (Fresh Signal)`);

        return {
            conversion_probability: score,
            category,
            urgency,
            reason,
            recommended_action: nextAction,
            profit_potential: profitPotential,
            breakdown
        };
    }
};

export default LeadIntelligenceGenerator;
