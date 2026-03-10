import pool from "../../../../loaders/db.loader.js";

// --- CAMPAIGNS ---

export async function createCampaign(companyId, data) {
    const {
        campaign_id, platform, name, objective,
        budget_type, budget_amount, start_date, end_date,
        status, optimization_goal, bid_strategy, is_ab_test, budget_pacing_alert_threshold
    } = data;

    const res = await pool.query(
        `INSERT INTO ad_campaigns 
      (company_id, campaign_id, platform, name, objective, budget_type, budget_amount, start_date, end_date, status, optimization_goal, bid_strategy, is_ab_test, budget_pacing_alert_threshold)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
     RETURNING *`,
        [companyId, campaign_id, platform || 'meta', name, objective, budget_type, budget_amount, start_date, end_date, status || 'Active', optimization_goal, bid_strategy, is_ab_test || false, budget_pacing_alert_threshold]
    );
    return res.rows[0];
}

export async function getCampaigns(companyId, filters = {}) {
    let query = `SELECT * FROM ad_campaigns WHERE company_id = $1`;
    const values = [companyId];

    if (filters.platform) {
        query += ` AND platform = $${values.length + 1}`;
        values.push(filters.platform);
    }

    query += ` ORDER BY created_at DESC`;

    const res = await pool.query(query, values);
    return res.rows;
}

export async function getCampaignById(companyId, campaignId) {
    const res = await pool.query(
        `SELECT * FROM ad_campaigns WHERE company_id = $1 AND campaign_id = $2`,
        [companyId, campaignId]
    );
    return res.rows[0];
}

export async function updateCampaign(companyId, campaignId, updates) {
    // updates is an object { name: '...', status: '...' }
    const fields = Object.keys(updates);
    const values = Object.values(updates);

    if (fields.length === 0) return null;

    const setClause = fields.map((f, i) => `${f} = $${i + 3}`).join(', ');

    const res = await pool.query(
        `UPDATE ad_campaigns SET ${setClause}, updated_at = NOW() 
     WHERE company_id = $1 AND campaign_id = $2 RETURNING *`,
        [companyId, campaignId, ...values]
    );
    return res.rows[0];
}

// --- AD SETS ---

export async function createAdSet(companyId, data) {
    const {
        campaign_id, adset_id, platform, name,
        target_location, age_min, age_max, gender,
        ab_test_group
    } = data;

    const res = await pool.query(
        `INSERT INTO ad_sets 
      (company_id, campaign_id, adset_id, platform, name, target_location, age_min, age_max, gender, ab_test_group)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
        [companyId, campaign_id, adset_id, platform || 'meta', name, target_location, age_min, age_max, gender, ab_test_group]
    );
    return res.rows[0];
}

export async function getAdSets(companyId, campaignId) {
    const res = await pool.query(
        `SELECT * FROM ad_sets WHERE company_id = $1 AND campaign_id = $2 ORDER BY created_at DESC`,
        [companyId, campaignId]
    );
    return res.rows;
}

// --- CREATIVES ---

export async function createAdCreative(companyId, data) {
    const {
        adset_id, creative_id, platform, name,
        format, media_url, ad_text, headline, destination_url
    } = data;

    const res = await pool.query(
        `INSERT INTO ad_creatives
      (company_id, adset_id, creative_id, platform, name, format, media_url, ad_text, headline, destination_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
        [companyId, adset_id, creative_id, platform || 'meta', name, format, media_url, ad_text, headline, destination_url]
    );
    return res.rows[0];
}

export async function getCreatives(companyId, adsetId) {
    const res = await pool.query(
        `SELECT * FROM ad_creatives WHERE company_id = $1 AND adset_id = $2`,
        [companyId, adsetId]
    );
    return res.rows;
}

// --- INTEGRATIONS ---

export async function upsertIntegration(companyId, data) {
    const {
        platform, access_token, refresh_token,
        account_id, pixel_id, catalog_id, shop_id, webhook_secret
    } = data;

    const res = await pool.query(
        `INSERT INTO ad_integrations 
      (company_id, platform, handle, access_token, refresh_token, account_id, page_id, pixel_id, catalog_id, shop_id, webhook_secret)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     ON CONFLICT (company_id, platform) 
     DO UPDATE SET 
       handle = EXCLUDED.handle,
       access_token = EXCLUDED.access_token,
       refresh_token = EXCLUDED.refresh_token,
       account_id = EXCLUDED.account_id,
       page_id = EXCLUDED.page_id,
       pixel_id = EXCLUDED.pixel_id,
       catalog_id = EXCLUDED.catalog_id,
       shop_id = EXCLUDED.shop_id,
       webhook_secret = EXCLUDED.webhook_secret,
       updated_at = NOW(),
       is_active = true
     RETURNING *`,
        [companyId, platform, data.handle, access_token, refresh_token, account_id, data.page_id, pixel_id, catalog_id, shop_id, webhook_secret]
    );
    return res.rows[0];
}

export async function getIntegration(companyId, platform) {
    const res = await pool.query(
        `SELECT * FROM ad_integrations WHERE company_id = $1 AND platform = $2`,
        [companyId, platform]
    );
    return res.rows[0];
}

// --- METRICS ---

export async function updateCampaignMetrics(companyId, data) {
    const {
        campaign_id, date, platform,
        impressions, clicks, conversions,
        spend, revenue
    } = data;

    // Calculate generic KPI if possible, otherwise DB defaults handle it or triggered updates
    const cpa = conversions > 0 ? spend / conversions : null;
    const roas = spend > 0 ? revenue / spend : null;

    const res = await pool.query(
        `INSERT INTO campaign_metrics
      (company_id, campaign_id, platform, date, impressions, clicks, conversions, spend, revenue, cpa, roas)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     ON CONFLICT (campaign_id, date)
     DO UPDATE SET
       impressions = EXCLUDED.impressions,
       clicks = EXCLUDED.clicks,
       conversions = EXCLUDED.conversions,
       spend = EXCLUDED.spend,
       revenue = EXCLUDED.revenue,
       cpa = EXCLUDED.cpa,
       roas = EXCLUDED.roas
     RETURNING *`,
        [companyId, campaign_id, platform, date, impressions, clicks, conversions, spend, revenue, cpa, roas]
    );
    return res.rows[0];
}

export async function getCampaignMetrics(companyId, campaignId) {
    const res = await pool.query(
        `SELECT * FROM campaign_metrics WHERE company_id = $1 AND campaign_id = $2 ORDER BY date ASC`,
        [companyId, campaignId]
    );
    return res.rows;
}

// --- RECOMMENDATIONS ---

export async function createRecommendation(companyId, data) {
    const { campaign_id, type, suggestion } = data;
    const res = await pool.query(
        `INSERT INTO ad_recommendations (company_id, campaign_id, type, suggestion)
     VALUES ($1, $2, $3, $4) RETURNING *`,
        [companyId, campaign_id, type, suggestion]
    );
    return res.rows[0];
}

export async function getRecommendations(companyId) {
    // pending recommendations
    const res = await pool.query(
        `SELECT * FROM ad_recommendations WHERE company_id = $1 AND status = 'Pending' ORDER BY created_at DESC`,
        [companyId]
    );
    return res.rows;
}

// --- MARKETING POSTS (ORGANIC) ---

export async function upsertMarketingPost(companyId, data) {
    const {
        platform, external_post_id, content, media_url, post_url,
        published_at, likes_count, comments_count, shares_count, reach_count
    } = data;

    const res = await pool.query(
        `INSERT INTO marketing_posts 
      (company_id, platform, external_post_id, content, media_url, post_url, published_at, likes_count, comments_count, shares_count, reach_count)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     ON CONFLICT (external_post_id) 
     DO UPDATE SET 
       content = EXCLUDED.content,
       media_url = EXCLUDED.media_url,
       likes_count = EXCLUDED.likes_count,
       comments_count = EXCLUDED.comments_count,
       shares_count = EXCLUDED.shares_count,
       reach_count = EXCLUDED.reach_count,
       updated_at = NOW()
     RETURNING *`,
        [companyId, platform, external_post_id, content, media_url, post_url, published_at, likes_count, comments_count, shares_count, reach_count]
    );
    return res.rows[0];
}

export async function getMarketingPosts(companyId, platform) {
    const res = await pool.query(
        `SELECT * FROM marketing_posts WHERE company_id = $1 AND platform = $2 ORDER BY published_at DESC`,
        [companyId, platform]
    );
    return res.rows;
}

export async function linkPostToERP(companyId, externalPostId, linkedToType, linkedToId) {
    const res = await pool.query(
        `UPDATE marketing_posts SET linked_to_type = $3, linked_to_id = $4, updated_at = NOW() 
     WHERE company_id = $1 AND external_post_id = $2 RETURNING *`,
        [companyId, externalPostId, linkedToType, linkedToId]
    );
    return res.rows[0];
}

// --- WEBHOOK EVENTS ---

export async function logWebhookEvent(platform, eventType, payload, companyId = null) {
    const res = await pool.query(
        `INSERT INTO webhook_events (company_id, platform, event_type, payload)
     VALUES ($1, $2, $3, $4) RETURNING *`,
        [companyId, platform, eventType, JSON.stringify(payload)]
    );
    return res.rows[0];
}

