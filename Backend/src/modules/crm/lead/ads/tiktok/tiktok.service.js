import * as AdsModel from "../ads.model.js";
import { TikTokSDK } from "./tiktok.sdk.js";

// Helper to get SDK
async function getTikTokSDK(companyId) {
    const connection = await AdsModel.getIntegration(companyId, 'tiktok');
    if (!connection || !connection.is_active) {
        throw new Error("No active TikTok connection found.");
    }
    const sdk = new TikTokSDK(connection.access_token);
    return { sdk, connection };
}

export async function getIntegration(companyId) {
    return await AdsModel.getIntegration(companyId, 'tiktok');
}

export async function connect(companyId, data) {
    const sdk = new TikTokSDK(data.access_token);
    // Fetch profile to get handle
    const profile = await sdk.getProfile(data.account_id);

    return await AdsModel.upsertIntegration(companyId, {
        ...data,
        handle: profile?.username || 'user',
        platform: 'tiktok'
    });
}

export async function launchCampaign(companyId, payload) {
    const { campaign, adsets } = payload;
    const { sdk, connection } = await getTikTokSDK(companyId);

    // 1. Create Campaign
    const extCamp = await sdk.createCampaign(connection.account_id, campaign);
    const dbCampaign = await AdsModel.createCampaign(companyId, {
        ...campaign,
        campaign_id: `CMP-TT-${Date.now()}`,
        external_campaign_id: extCamp.external_id,
        platform: 'tiktok',
        status: extCamp.status || 'Active'
    });

    const result = { ...dbCampaign, adsets: [] };

    // 2. Create AdSets (Ad Groups)
    for (const adsetPayload of adsets) {
        const { creatives, ...adsetData } = adsetPayload;

        const extAdSet = await sdk.createAdSet(connection.account_id, {
            ...adsetData,
            external_campaign_id: dbCampaign.external_campaign_id
        });

        const dbAdSet = await AdsModel.createAdSet(companyId, {
            ...adsetData,
            campaign_id: dbCampaign.campaign_id,
            adset_id: `ADS-TT-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            external_adset_id: extAdSet.external_id,
            platform: 'tiktok'
        });

        const adsetResult = { ...dbAdSet, creatives: [] };

        // 3. Create Creatives (Ads)
        if (creatives && creatives.length > 0) {
            for (const creativePayload of creatives) {
                const extCreative = await sdk.createCreative(connection.account_id, {
                    ...creativePayload,
                    external_adset_id: dbAdSet.external_adset_id
                });

                const dbCreative = await AdsModel.createAdCreative(companyId, {
                    ...creativePayload,
                    adset_id: dbAdSet.adset_id,
                    creative_id: `CRT-TT-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                    external_creative_id: extCreative.external_id,
                    platform: 'tiktok'
                });
                adsetResult.creatives.push(dbCreative);
            }
        }
        result.adsets.push(adsetResult);
    }

    return result;
}

export async function getCampaigns(companyId) {
    return await AdsModel.getCampaigns(companyId, { platform: 'tiktok' });
}

export async function syncMetrics(companyId) {
    const { sdk, connection } = await getTikTokSDK(companyId);
    const campaigns = await AdsModel.getCampaigns(companyId, { platform: 'tiktok' });
    const active = campaigns.filter(c => c.status === 'Active');

    const results = [];
    for (const camp of active) {
        try {
            const metrics = await sdk.getMetrics(connection.account_id, camp.external_campaign_id);
            await AdsModel.updateCampaignMetrics(companyId, {
                company_id: companyId,
                campaign_id: camp.campaign_id,
                platform: 'tiktok',
                date: new Date().toISOString().split('T')[0],
                ...metrics
            });
            results.push({ id: camp.campaign_id, status: 'synced' });
        } catch (e) {
            console.error(`Failed to sync tiktok campaign ${camp.id}`, e);
            results.push({ id: camp.campaign_id, status: 'failed', error: e.message });
        }
    }
    return results;
}

// --- ORGANIC CONTENT ---

export async function syncOrganicPosts(companyId) {
    const { sdk, connection } = await getTikTokSDK(companyId);

    // TikTok video list
    const posts = await sdk.getOrganicPosts(connection.account_id, connection.handle);
    const results = [];

    for (const post of posts) {
        const insights = await sdk.getPostInsights(connection.account_id, post.external_id);
        const dbPost = await AdsModel.upsertMarketingPost(companyId, {
            ...post,
            platform: 'tiktok',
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
    return await AdsModel.getMarketingPosts(companyId, 'tiktok');
}

export async function linkPost(companyId, payload) {
    const { externalPostId, linkedToType, linkedToId } = payload;
    return await AdsModel.linkPostToERP(companyId, externalPostId, linkedToType, linkedToId);
}
