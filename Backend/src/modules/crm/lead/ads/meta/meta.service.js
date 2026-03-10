import * as AdsModel from "../ads.model.js";
import { MetaSDK } from "./meta.sdk.js";

// Helper to get SDK
async function getMetaSDK(companyId) {
    const connection = await AdsModel.getIntegration(companyId, 'meta');
    if (!connection || !connection.is_active) {
        throw new Error("No active Meta connection found.");
    }
    const sdk = new MetaSDK(connection.access_token);
    return { sdk, connection };
}

export async function connect(companyId, data) {
    // Validate token using SDK? (Optional but good)
    try {
        const sdk = new MetaSDK(data.access_token);
        // await sdk.validateToken(); // If SDK has this
    } catch (e) {
        console.warn("Meta Token Validation Warning (Skipped):", e.message);
    }

    return await AdsModel.upsertIntegration(companyId, {
        ...data,
        platform: 'meta'
    });
}

export async function getIntegration(companyId) {
    return await AdsModel.getIntegration(companyId, 'meta');
}

export async function launchCampaign(companyId, payload) {
    const { campaign, adsets } = payload;
    const { sdk, connection } = await getMetaSDK(companyId);

    // 1. Create Campaign
    const extCamp = await sdk.createCampaign(connection.account_id, campaign);
    const dbCampaign = await AdsModel.createCampaign(companyId, {
        ...campaign,
        campaign_id: `CMP-${Date.now()}`,
        external_campaign_id: extCamp.external_id,
        platform: 'meta',
        status: extCamp.status || 'Active'
    });

    const result = { ...dbCampaign, adsets: [] };

    // 2. Create AdSets
    for (const adsetPayload of adsets) {
        const { creatives, ...adsetData } = adsetPayload;

        const extAdSet = await sdk.createAdSet(connection.account_id, {
            ...adsetData,
            external_campaign_id: dbCampaign.external_campaign_id
        });

        const dbAdSet = await AdsModel.createAdSet(companyId, {
            ...adsetData,
            campaign_id: dbCampaign.campaign_id,
            adset_id: `ADS-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            external_adset_id: extAdSet.external_id,
            platform: 'meta'
        });

        const adsetResult = { ...dbAdSet, creatives: [] };

        // 3. Create Creatives
        if (creatives && creatives.length > 0) {
            for (const creativePayload of creatives) {
                const extCreative = await sdk.createCreative(connection.account_id, {
                    ...creativePayload,
                    external_adset_id: dbAdSet.external_adset_id
                });

                const dbCreative = await AdsModel.createAdCreative(companyId, {
                    ...creativePayload,
                    adset_id: dbAdSet.adset_id,
                    creative_id: `CRT-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                    external_creative_id: extCreative.external_id,
                    platform: 'meta'
                });
                adsetResult.creatives.push(dbCreative);
            }
        }
        result.adsets.push(adsetResult);
    }

    return result;
}

export async function getCampaigns(companyId) {
    return await AdsModel.getCampaigns(companyId, { platform: 'meta' });
}

export async function getMetrics(companyId, campaignId) {
    const metrics = await AdsModel.getCampaignMetrics(companyId, campaignId);
    return metrics;
}

export async function syncMetrics(companyId) {
    const { sdk, connection } = await getMetaSDK(companyId);
    const campaigns = await AdsModel.getCampaigns(companyId, { platform: 'meta' });
    const active = campaigns.filter(c => c.status === 'Active');

    const results = [];
    for (const camp of active) {
        try {
            const metrics = await sdk.getMetrics(connection.account_id, camp.external_campaign_id);
            await AdsModel.updateCampaignMetrics(companyId, {
                company_id: companyId,
                campaign_id: camp.campaign_id,
                platform: 'meta',
                date: new Date().toISOString().split('T')[0],
                ...metrics
            });
            results.push({ id: camp.campaign_id, status: 'synced' });
        } catch (e) {
            console.error(`Failed to sync meta campaign ${camp.id}`, e);
            results.push({ id: camp.campaign_id, status: 'failed', error: e.message });
        }
    }
    return results;
}

// --- ORGANIC CONTENT ---

export async function syncOrganicPosts(companyId) {
    const { sdk, connection } = await getMetaSDK(companyId);
    if (!connection.page_id) throw new Error("Meta Page ID not connected.");

    const fbPosts = await sdk.getOrganicPosts(connection.page_id, 'facebook');
    let igPosts = [];
    try {
        igPosts = await sdk.getOrganicPosts(connection.page_id, 'instagram');
    } catch (e) {
        console.warn("Meta IG Sync skipped or failed:", e.message);
    }

    const allPosts = [...fbPosts, ...igPosts];
    const results = [];

    for (const post of allPosts) {
        const insights = await sdk.getPostInsights(post.external_id);
        const dbPost = await AdsModel.upsertMarketingPost(companyId, {
            ...post,
            likes_count: insights.likes,
            comments_count: insights.comments,
            shares_count: insights.shares,
            reach_count: insights.reach
        });
        results.push(dbPost);
    }
    return results;
}


export async function listOrganicPosts(companyId) {
    // We can fetch both if needed, but the UI might want to filter.
    // Let's return all and let UI filter or refine the model.
    const posts = await AdsModel.getMarketingPosts(companyId, 'facebook');
    const igPosts = await AdsModel.getMarketingPosts(companyId, 'instagram');
    return [...posts, ...igPosts];
}


export async function publishOrganicPost(companyId, payload) {
    const { message, link } = payload;
    const { sdk, connection } = await getMetaSDK(companyId);
    if (!connection.page_id) throw new Error("Meta Page ID not connected.");

    const extPost = await sdk.publishOrganicPost(connection.page_id, message, link);

    // Sync immediately
    const insights = await sdk.getPostInsights(extPost.external_id);
    return await AdsModel.upsertMarketingPost(companyId, {
        external_post_id: extPost.external_id,
        platform: 'meta',
        content: message,
        post_url: `https://facebook.com/${extPost.external_id}`,
        published_at: new Date(),
        likes_count: insights.likes,
        comments_count: insights.comments,
        shares_count: insights.shares,
        reach_count: insights.reach
    });
}

export async function linkPost(companyId, payload) {
    const { externalPostId, linkedToType, linkedToId } = payload;
    return await AdsModel.linkPostToERP(companyId, externalPostId, linkedToType, linkedToId);
}

