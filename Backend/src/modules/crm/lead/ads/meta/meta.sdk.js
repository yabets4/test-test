import bizSdk from 'facebook-nodejs-business-sdk';

const {
    FacebookAdsApi,
    AdAccount,
    Campaign,
    AdSet,
    AdCreative,
    Page,
    IGUser,
    IGMedia,
    PagePost,
    AbstractCrudObject: FacebookAdsObject
} = bizSdk;

/**
 * Meta SDK Wrapper using official facebook-nodejs-business-sdk
 * Requires valid access_token, ad_account_id (act_<ID>)
 */
export class MetaSDK {
    constructor(accessToken) {
        this.accessToken = accessToken;
        // The SDK uses a global instance but also allows passing it.
        // Initializing it globally is standard for this SDK.
        FacebookAdsApi.init(accessToken);
    }

    // --- Campaigns ---
    async createCampaign(adAccountId, data) {
        try {
            const account = new AdAccount(this._formatAccountId(adAccountId));
            const fields = [];
            const params = {
                name: data.name,
                objective: this._mapObjective(data.objective),
                status: data.status === 'Active' ? 'ACTIVE' : 'PAUSED',
                special_ad_categories: [], // Default to none
                buying_type: 'AUCTION',
            };

            if (data.budget_type === 'Daily') {
                params.daily_budget = Math.round(data.budget_amount * 100); // Cents
            } else {
                params.lifetime_budget = Math.round(data.budget_amount * 100);
            }

            const campaign = await account.createCampaign(fields, params);
            return { external_id: campaign.id, status: data.status || 'Active' };
        } catch (error) {
            this._handleError(error);
        }
    }

    // --- Ad Sets ---
    async createAdSet(adAccountId, data) {
        try {
            const account = new AdAccount(this._formatAccountId(adAccountId));
            const fields = [];
            const params = {
                name: data.name,
                campaign_id: data.external_campaign_id,
                billing_event: 'IMPRESSIONS',
                optimization_goal: 'REACH',
                status: 'ACTIVE',
                targeting: {
                    geo_locations: { countries: ['US'] },
                    age_min: data.age_min,
                    age_max: data.age_max,
                    genders: data.gender === 'Male' ? [1] : data.gender === 'Female' ? [2] : [1, 2],
                },
                start_time: new Date().toISOString(),
            };

            const adset = await account.createAdSet(fields, params);
            return { external_id: adset.id };
        } catch (error) {
            this._handleError(error);
        }
    }

    // --- Creatives ---
    async createCreative(adAccountId, data) {
        try {
            const account = new AdAccount(this._formatAccountId(adAccountId));
            const fields = [];
            const params = {
                name: data.name,
                object_story_spec: {
                    page_id: data.page_id,
                    link_data: {
                        message: data.ad_text,
                        link: data.destination_url,
                        caption: data.headline,
                        picture: data.media_url
                    }
                }
            };

            const creative = await account.createAdCreative(fields, params);
            return { external_id: creative.id };
        } catch (error) {
            this._handleError(error);
        }
    }

    // --- Metrics (Ads) ---
    async getMetrics(campaignId) {
        try {
            const campaign = new Campaign(campaignId);
            const fields = ['impressions', 'clicks', 'spend', 'actions'];
            const params = { date_preset: 'today' };

            const insights = await campaign.getInsights(fields, params);
            const data = insights[0] || {};
            const actions = (data.actions || [])._data || data.actions || []; // SDK can return wrapper
            const conversions = actions.reduce((acc, act) => acc + parseInt(act.value || 0), 0);

            return {
                impressions: parseInt(data.impressions || 0),
                clicks: parseInt(data.clicks || 0),
                spend: parseFloat(data.spend || 0),
                conversions: conversions,
                revenue: 0
            };
        } catch (error) {
            console.warn("Meta SDK Metrics Error:", error.message);
            return { impressions: 0, clicks: 0, spend: 0, conversions: 0, revenue: 0 };
        }
    }

    // --- Organic Content ---
    async getOrganicPosts(pageId, type = 'facebook') {
        try {
            if (type === 'instagram') {
                const page = new Page(pageId);
                // Get IG Business ID first
                const pageData = await page.get(['instagram_business_account']);
                const igId = pageData.instagram_business_account?.id;
                if (!igId) throw new Error("No Instagram account linked to this page.");

                const igUser = new IGUser(igId);
                const media = await igUser.getMedia(['id', 'caption', 'permalink', 'media_url', 'timestamp', 'media_type']);

                return (media || []).map(m => ({
                    external_id: m.id,
                    content: m.caption,
                    media_url: m.media_url,
                    post_url: m.permalink,
                    published_at: m.timestamp,
                    platform: 'instagram'
                }));
            }

            const page = new Page(pageId);
            const feed = await page.getFeed(['id', 'message', 'permalink_url', 'full_picture', 'created_time']);
            return (feed || []).map(post => ({
                external_id: post.id,
                content: post.message,
                media_url: post.full_picture,
                post_url: post.permalink_url,
                published_at: post.created_time,
                platform: 'facebook'
            }));
        } catch (error) {
            this._handleError(error);
        }
    }

    async getPostInsights(postId) {
        try {
            // Using AbstractCrudObject as a generic node
            const node = new FacebookAdsObject(postId);
            const data = await node.get(['likes.summary(true)', 'comments.summary(true)', 'shares']);

            return {
                likes: data.likes?.summary?.total_count || 0,
                comments: data.comments?.summary?.total_count || 0,
                shares: data.shares?.count || 0,
                reach: 0
            };
        } catch (error) {
            console.warn(`Meta SDK Post Info Error for ${postId}:`, error.message);
            return { likes: 0, comments: 0, shares: 0, reach: 0 };
        }
    }

    async publishOrganicPost(pageId, message, link) {
        try {
            const page = new Page(pageId);
            const fields = [];
            const params = { message };
            if (link) params.link = link;

            const res = await page.createFeed(fields, params);
            return { external_id: res.id };
        } catch (error) {
            this._handleError(error);
        }
    }

    // --- Helpers ---
    _formatAccountId(id) {
        return id.startsWith('act_') ? id : `act_${id}`;
    }

    _mapObjective(objective) {
        const map = {
            'Traffic': 'OUTCOME_TRAFFIC',
            'Conversions': 'OUTCOME_SALES',
            'Awareness': 'OUTCOME_AWARENESS',
            'Lead Generation': 'OUTCOME_LEADS',
            'Engagement': 'OUTCOME_ENGAGEMENT'
        };
        return map[objective] || 'OUTCOME_TRAFFIC';
    }

    _handleError(error) {
        console.error("Meta SDK Error Object:", JSON.stringify(error, Object.getOwnPropertyNames(error)));
        const msg = error.error_user_msg || error.message || "Unknown Meta SDK Error";
        throw new Error(`Meta SDK Error: ${msg}`);
    }
}
