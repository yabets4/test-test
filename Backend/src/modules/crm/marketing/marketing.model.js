import pool from "../../../loaders/db.loader.js";

// --- INTEGRATIONS (Organic Accounts) ---

export async function upsertMarketingIntegration(companyId, data) {
    const {
        platform, handle, access_token, refresh_token,
        page_id, account_id
    } = data;

    const res = await pool.query(
        `INSERT INTO marketing_integrations 
      (company_id, platform, handle, access_token, refresh_token, page_id, account_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (company_id, platform, handle) 
     DO UPDATE SET 
       access_token = EXCLUDED.access_token,
       refresh_token = EXCLUDED.refresh_token,
       page_id = EXCLUDED.page_id,
       account_id = EXCLUDED.account_id,
       updated_at = NOW(),
       is_active = true
     RETURNING *`,
        [companyId, platform, handle, access_token, refresh_token, page_id, account_id]
    );
    return res.rows[0];
}

export async function getMarketingIntegrations(companyId) {
    const res = await pool.query(
        `SELECT * FROM marketing_integrations WHERE company_id = $1 AND is_active = true`,
        [companyId]
    );
    return res.rows;
}

export async function disconnectMarketingAccount(companyId, id) {
    const res = await pool.query(
        `UPDATE marketing_integrations SET is_active = false, updated_at = NOW()
     WHERE company_id = $1 AND id = $2 RETURNING *`,
        [companyId, id]
    );
    return res.rows[0];
}

// --- POSTS ---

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

export async function getMarketingPosts(companyId, filters = {}) {
    let query = `SELECT * FROM marketing_posts WHERE company_id = $1`;
    const values = [companyId];

    if (filters.platform) {
        query += ` AND platform = $${values.length + 1}`;
        values.push(filters.platform);
    }

    query += ` ORDER BY published_at DESC`;

    const res = await pool.query(query, values);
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
