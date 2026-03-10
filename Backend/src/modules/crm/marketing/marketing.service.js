import * as MarketingModel from "./marketing.model.js";
import { MetaSDK } from "../lead/ads/meta/meta.sdk.js";
import { TikTokSDK } from "../lead/ads/tiktok/tiktok.sdk.js";

// Helper to get SDK for an integration
async function getPlatformSDK(integration) {
    if (integration.platform === 'facebook' || integration.platform === 'instagram') {
        const sdk = new MetaSDK(integration.access_token);
        return { sdk, connection: integration };
    }
    if (integration.platform === 'tiktok') {
        const sdk = new TikTokSDK(integration.access_token);
        return { sdk, connection: integration };
    }
    throw new Error(`Platform ${integration.platform} not supported.`);
}

export async function connectAccount(companyId, payload) {
    // payload: { platform, handle, access_token, refresh_token, page_id, account_id }
    return await MarketingModel.upsertMarketingIntegration(companyId, payload);
}

export async function getConnections(companyId) {
    return await MarketingModel.getMarketingIntegrations(companyId);
}

export async function disconnectAccount(companyId, id) {
    return await MarketingModel.disconnectMarketingAccount(companyId, id);
}

export async function syncAllPosts(companyId) {
    const integrations = await MarketingModel.getMarketingIntegrations(companyId);
    const results = [];

    for (const integration of integrations) {
        try {
            const { sdk } = await getPlatformSDK(integration);
            let posts = [];

            if (integration.platform === 'facebook' || integration.platform === 'instagram') {
                posts = await sdk.getOrganicPosts(integration.page_id, integration.platform);
            } else if (integration.platform === 'tiktok') {
                posts = await sdk.getOrganicPosts(integration.account_id, integration.handle);
            }

            for (const post of posts) {
                const insights = await sdk.getPostInsights(post.external_id || post.id, integration.account_id);
                const dbPost = await MarketingModel.upsertMarketingPost(companyId, {
                    ...post,
                    likes_count: insights.likes,
                    comments_count: insights.comments,
                    shares_count: insights.shares,
                    reach_count: insights.reach
                });
                results.push(dbPost);
            }
        } catch (e) {
            console.error(`Sync failed for ${integration.platform} (${integration.handle}):`, e.message);
        }
    }
    return results;
}

export async function listPosts(companyId, filters) {
    return await MarketingModel.getMarketingPosts(companyId, filters);
}

export async function publishPost(companyId, payload) {
    const { integrationId, message, link } = payload;
    const integrations = await MarketingModel.getMarketingIntegrations(companyId);
    const integration = integrations.find(i => i.id === integrationId);
    if (!integration) throw new Error("Account not found.");

    const { sdk } = await getPlatformSDK(integration);
    let extResult;

    if (integration.platform === 'facebook') {
        extResult = await sdk.publishOrganicPost(integration.page_id, message, link);
    } else {
        throw new Error("Direct publishing not supported for this platform yet.");
    }

    // Sync the new post immediately
    const insights = await sdk.getPostInsights(extResult.external_id);
    return await MarketingModel.upsertMarketingPost(companyId, {
        platform: integration.platform,
        external_post_id: extResult.external_id,
        content: message,
        post_url: `https://${integration.platform}.com/${extResult.external_id}`,
        published_at: new Date(),
        likes_count: insights.likes,
        comments_count: insights.comments,
        shares_count: insights.shares,
        reach_count: insights.reach
    });
}

export async function linkPost(companyId, payload) {
    const { externalPostId, linkedToType, linkedToId } = payload;
    return await MarketingModel.linkPostToERP(companyId, externalPostId, linkedToType, linkedToId);
}
