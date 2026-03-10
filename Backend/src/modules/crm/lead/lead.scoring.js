import pool from "../../../loaders/db.loader.js";

export async function calculateLeadScore(companyId, leadId) {
    try {
        // Fetch lead data with related information
        const leadData = await pool.query(
            `SELECT 
        l.lead_id,
        l.lead_type,
        l.email,
        l.primary_phone,
        l.billing_address,
        l.shipping_address,
        l.latitude,
        l.longitude,
        l.contact_person_name,
        l.contact_person_number,
        l.contact_person_job,
        l.created_at,
        lp.status,
        lp.priority,
        lp.lead_score as current_score
       FROM leads l
       LEFT JOIN leads_profile lp ON l.company_id = lp.company_id AND l.lead_id = lp.lead_id
       WHERE l.company_id = $1 AND l.lead_id = $2`,
            [companyId, leadId]
        );

        if (leadData.rows.length === 0) {
            throw new Error("Lead not found");
        }

        const lead = leadData.rows[0];

        // Count quotes for this lead
        const quotesData = await pool.query(
            `SELECT COUNT(*) as quote_count FROM quotes WHERE company_id = $1 AND lead_id = $2`,
            [companyId, leadId]
        );
        const quoteCount = parseInt(quotesData.rows[0].quote_count) || 0;

        // Count orders for this lead
        const ordersData = await pool.query(
            `SELECT COUNT(*) as order_count FROM orders WHERE company_id = $1 AND lead_id = $2`,
            [companyId, leadId]
        );
        const orderCount = parseInt(ordersData.rows[0].order_count) || 0;

        // Calculate score breakdown
        const breakdown = {
            engagement: 0,
            demographic: 0,
            behavior: 0,
            details: {}
        };

        // 1. ENGAGEMENT SCORE (40 points max)
        if (lead.email) {
            breakdown.engagement += 5;
            breakdown.details.has_email = 5;
        }
        if (lead.primary_phone) {
            breakdown.engagement += 5;
            breakdown.details.has_phone = 5;
        }
        // Quotes: +10 points per quote (max 15)
        const quotePoints = Math.min(quoteCount * 10, 15);
        breakdown.engagement += quotePoints;
        breakdown.details.quotes = { count: quoteCount, points: quotePoints };

        // Orders: +15 points per order (max 15)
        const orderPoints = Math.min(orderCount * 15, 15);
        breakdown.engagement += orderPoints;
        breakdown.details.orders = { count: orderCount, points: orderPoints };

        // 2. DEMOGRAPHIC SCORE (30 points max)
        if (lead.lead_type === 'Company') {
            breakdown.demographic += 10;
            breakdown.details.is_company = 10;
        }
        if (lead.contact_person_name && (lead.contact_person_number || lead.contact_person_job)) {
            breakdown.demographic += 5;
            breakdown.details.has_contact_person = 5;
        }

        // Address points (+5 if either billing or shipping is present)
        if ((lead.billing_address && lead.billing_address.trim().length > 0) ||
            (lead.shipping_address && lead.shipping_address.trim().length > 0)) {
            breakdown.demographic += 10;
            breakdown.details.has_address = 10;
        }

        // Location points (+5 if coordinates are present)
        if (lead.latitude && lead.longitude) {
            breakdown.demographic += 5;
            breakdown.details.has_coordinates = 5;
        }

        // 3. BEHAVIOR SCORE (30 points max)
        const status = lead.status || 'New';
        if (status === 'Qualified') {
            breakdown.behavior += 15;
            breakdown.details.status_qualified = 15;
        } else if (status === 'Proposal Sent') {
            breakdown.behavior += 10;
            breakdown.details.status_proposal = 10;
        } else if (status === 'Contacted') {
            breakdown.behavior += 5;
            breakdown.details.status_contacted = 5;
        }

        const priority = lead.priority || 'Medium';
        if (priority === 'High') {
            breakdown.behavior += 10;
            breakdown.details.priority_high = 10;
        } else if (priority === 'Medium') {
            breakdown.behavior += 5;
            breakdown.details.priority_medium = 5;
        }

        // Recency: +5 points if created in last 30 days
        const daysSinceCreation = Math.floor((new Date() - new Date(lead.created_at)) / (1000 * 60 * 60 * 24));
        if (daysSinceCreation <= 30) {
            breakdown.behavior += 5;
            breakdown.details.recent_lead = { days: daysSinceCreation, points: 5 };
        }

        // Calculate total score
        const totalScore = Math.min(breakdown.engagement + breakdown.demographic + breakdown.behavior, 100);

        // Determine category
        let category = 'Cold';
        if (totalScore >= 80) {
            category = 'Hot';
        } else if (totalScore >= 50) {
            category = 'Warm';
        }

        // Update lead score in database
        await pool.query(
            `UPDATE leads_profile 
       SET lead_score = $1, score_updated_at = NOW()
       WHERE company_id = $2 AND lead_id = $3`,
            [totalScore, companyId, leadId]
        );

        // Record score history if score changed
        if (lead.current_score !== totalScore) {
            await pool.query(
                `INSERT INTO lead_scoring_history (company_id, lead_id, old_score, new_score, score_breakdown)
         VALUES ($1, $2, $3, $4, $5)`,
                [companyId, leadId, lead.current_score || 0, totalScore, JSON.stringify(breakdown)]
            );
        }

        return {
            score: totalScore,
            breakdown,
            category,
            previousScore: lead.current_score || 0
        };

    } catch (err) {
        console.error("[Lead Scoring] Error calculating score:", err);
        throw err;
    }
}

export async function recalculateAllScores(companyId) {
    try {
        // Get all lead IDs for the company
        const leadsData = await pool.query(
            `SELECT lead_id FROM leads WHERE company_id = $1`,
            [companyId]
        );

        let updated = 0;
        let errors = 0;

        for (const lead of leadsData.rows) {
            try {
                await calculateLeadScore(companyId, lead.lead_id);
                updated++;
            } catch (err) {
                console.error(`[Lead Scoring] Error calculating score for ${lead.lead_id}:`, err);
                errors++;
            }
        }

        return { updated, errors, total: leadsData.rows.length };

    } catch (err) {
        console.error("[Lead Scoring] Error recalculating all scores:", err);
        throw err;
    }
}

export async function getScoreBreakdown(companyId, leadId) {
    const result = await calculateLeadScore(companyId, leadId);
    return result;
}


export async function getScoreHistory(companyId, leadId, limit = 10) {
    try {
        const historyData = await pool.query(
            `SELECT old_score, new_score, score_breakdown, created_at
       FROM lead_scoring_history
       WHERE company_id = $1 AND lead_id = $2
       ORDER BY created_at DESC
       LIMIT $3`,
            [companyId, leadId, limit]
        );

        return historyData.rows;

    } catch (err) {
        console.error("[Lead Scoring] Error fetching score history:", err);
        throw err;
    }
}

export async function getLeadsByCategory(companyId, category) {
    let minScore = 0;
    let maxScore = 49;

    if (category === 'Warm') {
        minScore = 50;
        maxScore = 79;
    } else if (category === 'Hot') {
        minScore = 80;
        maxScore = 100;
    }

    try {
        const leadsData = await pool.query(
            `SELECT l.lead_id, l.name, l.email, l.primary_phone, 
              lp.status, lp.priority, lp.lead_score, lp.score_updated_at
       FROM leads l
       JOIN leads_profile lp ON l.company_id = lp.company_id AND l.lead_id = lp.lead_id
       WHERE l.company_id = $1 AND lp.lead_score >= $2 AND lp.lead_score <= $3
       ORDER BY lp.lead_score DESC`,
            [companyId, minScore, maxScore]
        );

        return leadsData.rows;

    } catch (err) {
        console.error("[Lead Scoring] Error fetching leads by category:", err);
        throw err;
    }
}
