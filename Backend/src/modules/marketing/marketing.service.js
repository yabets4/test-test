import pool from "../../loaders/db.loader.js";

export const MarketingService = {
    async getStats(companyId) {
        // 1. Get Campaign Counts
        const campaignsResult = await pool.query(
            `SELECT status, COUNT(*) as count FROM marketing_campaigns WHERE company_id = $1 GROUP BY status`,
            [companyId]
        );

        // 2. Get Segment Counts
        const segmentsResult = await pool.query(
            `SELECT COUNT(*) as count FROM marketing_segments WHERE company_id = $1`,
            [companyId]
        );

        // 3. Get Loyalty/Referral Stats
        const referralsResult = await pool.query(
            `SELECT COUNT(*) as count FROM marketing_referrals WHERE company_id = $1`,
            [companyId]
        );
        const convertedReferralsResult = await pool.query(
            `SELECT COUNT(*) as count FROM marketing_referrals WHERE company_id = $1 AND status = 'Converted'`,
            [companyId]
        );

        // 4. Get Loyalty Balance Total
        const loyaltyPointsResult = await pool.query(
            `SELECT SUM(points_balance) as total FROM marketing_loyalty_points WHERE company_id = $1`,
            [companyId]
        );

        // 5. Get Automation Rules Count
        const automationResult = await pool.query(
            `SELECT COUNT(*) as count FROM marketing_automation_rules WHERE company_id = $1`,
            [companyId]
        );

        // 6. Get Previous Month Stats for Percentage Changes
        const lastMonthCampaigns = await pool.query(
            `SELECT COUNT(*) as count FROM marketing_campaigns 
             WHERE company_id = $1 AND status = 'Active' 
             AND created_at < NOW() - INTERVAL '30 days'`,
            [companyId]
        );

        const lastMonthSegments = await pool.query(
            `SELECT COUNT(*) as count FROM marketing_segments 
             WHERE company_id = $1 AND created_at < NOW() - INTERVAL '30 days'`,
            [companyId]
        );

        // Note: loyalty_points doesn't have created_at, using updated_at instead
        const lastMonthLoyalty = await pool.query(
            `SELECT SUM(points_balance) as total FROM marketing_loyalty_points 
             WHERE company_id = $1 AND updated_at < NOW() - INTERVAL '30 days'`,
            [companyId]
        );

        const lastMonthAutomation = await pool.query(
            `SELECT COUNT(*) as count FROM marketing_automation_rules 
             WHERE company_id = $1 AND created_at < NOW() - INTERVAL '30 days'`,
            [companyId]
        );


        // 7. Top Channel (from campaigns - channels is JSONB array)
        const topChannel = await pool.query(
            `SELECT channel_item as channel, COUNT(*) as count 
             FROM marketing_campaigns, 
             jsonb_array_elements_text(channels) as channel_item
             WHERE company_id = $1 
             GROUP BY channel_item 
             ORDER BY count DESC 
             LIMIT 1`,
            [companyId]
        );

        // 9. Recent Activities (last 5 campaigns/segments/referrals)
        const recentCampaigns = await pool.query(
            `SELECT name, status, created_at as time, 'Campaign' as category 
             FROM marketing_campaigns 
             WHERE company_id = $1 
             ORDER BY created_at DESC 
             LIMIT 2`,
            [companyId]
        );
        const recentSegments = await pool.query(
            `SELECT name, 'Active' as status, created_at as time, 'Segment' as category 
             FROM marketing_segments 
             WHERE company_id = $1 
             ORDER BY created_at DESC 
             LIMIT 2`,
            [companyId]
        );
        const recentAutomation = await pool.query(
            `SELECT name, 
                    CASE WHEN is_active THEN 'Active' ELSE 'Inactive' END as status, 
                    created_at as time, 
                    'Automation' as category 
             FROM marketing_automation_rules 
             WHERE company_id = $1 
             ORDER BY created_at DESC 
             LIMIT 1`,
            [companyId]
        );

        // Calculate percentage changes
        const currentActiveCampaigns = parseInt(campaignsResult.rows.find(r => r.status === 'Active')?.count || 0);
        const previousActiveCampaigns = parseInt(lastMonthCampaigns.rows[0]?.count || 0);
        const campaignChange = previousActiveCampaigns > 0
            ? ((currentActiveCampaigns - previousActiveCampaigns) / previousActiveCampaigns * 100).toFixed(1)
            : 0;

        const currentSegments = parseInt(segmentsResult.rows[0].count);
        const previousSegments = parseInt(lastMonthSegments.rows[0]?.count || 0);
        const segmentChange = previousSegments > 0
            ? ((currentSegments - previousSegments) / previousSegments * 100).toFixed(1)
            : 0;

        const currentLoyalty = parseFloat(loyaltyPointsResult.rows[0].total || 0);
        const previousLoyalty = parseFloat(lastMonthLoyalty.rows[0]?.total || 0);
        const loyaltyChange = previousLoyalty > 0
            ? ((currentLoyalty - previousLoyalty) / previousLoyalty * 100).toFixed(1)
            : 0;

        const currentAutomation = parseInt(automationResult.rows[0].count);
        const previousAutomation = parseInt(lastMonthAutomation.rows[0]?.count || 0);
        const automationChange = previousAutomation > 0
            ? ((currentAutomation - previousAutomation) / previousAutomation * 100).toFixed(1)
            : 0;

        return {
            campaigns: {
                total: campaignsResult.rows.reduce((sum, row) => sum + parseInt(row.count), 0),
                active: currentActiveCampaigns,
                draft: campaignsResult.rows.find(r => r.status === 'Draft')?.count || 0,
                change: parseFloat(campaignChange)
            },
            segments: {
                count: currentSegments,
                change: parseFloat(segmentChange)
            },
            referrals: {
                total: parseInt(referralsResult.rows[0].count),
                converted: parseInt(convertedReferralsResult.rows[0].count)
            },
            loyaltyPoints: {
                total: currentLoyalty,
                change: parseFloat(loyaltyChange)
            },
            automationRules: {
                count: currentAutomation,
                change: parseFloat(automationChange)
            },
            metrics: {
                topChannel: topChannel.rows[0]?.channel || 'N/A'
            },
            recentActivities: [...recentCampaigns.rows, ...recentSegments.rows, ...recentAutomation.rows]
                .sort((a, b) => new Date(b.time) - new Date(a.time))
                .slice(0, 5)
        };
    }
};
