import axios from 'axios';

const TIKTOK_BASE_URL = 'https://business-api.tiktok.com/open_api/v1.3';

/**
 * TikTok SDK Wrapper
 * Requires access_token, advertiser_id
 */
export class TikTokSDK {
    constructor(accessToken) {
        this.accessToken = accessToken;
        this.client = axios.create({
            baseURL: TIKTOK_BASE_URL,
            headers: {
                'Content-Type': 'application/json',
                'Access-Token': this.accessToken
            }
        });
    }

    // --- Campaigns ---
    async createCampaign(advertiserId, data) {
        try {
            const payload = {
                advertiser_id: advertiserId,
                campaign_name: data.name,
                objective_type: this._mapObjective(data.objective),
                budget_mode: data.budget_type === 'Daily' ? 'BUDGET_MODE_DAY' : 'BUDGET_MODE_TOTAL',
                budget: data.budget_amount,
                campaign_type: 'REGULAR_CAMPAIGN'
            };

            const res = await this.client.post('/campaign/create/', payload);

            if (res.data.code !== 0) throw new Error(`TikTok API Error: ${res.data.message}`);

            return {
                external_id: res.data.data.campaign_id,
                status: 'Active'
            };
        } catch (error) {
            this._handleError(error);
        }
    }

    // --- Ad Groups (Ad Sets) ---
    async createAdSet(advertiserId, data) {
        try {
            const payload = {
                advertiser_id: advertiserId,
                campaign_id: data.external_campaign_id,
                adgroup_name: data.name,
                location: ["US"], // Real impl requires location IDs
                placement_type: "PLACEMENT_TYPE_NORMAL",
                placements: ["PLACEMENT_TIKTOK"],
                age: this._mapAge(data.age_min, data.age_max),
                gender: data.gender === 'Male' ? 'GENDER_MALE' : data.gender === 'Female' ? 'GENDER_FEMALE' : 'GENDER_UNLIMITED',
                // action_category, interest_category etc needed for real targeting
            };

            const res = await this.client.post('/adgroup/create/', payload);
            if (res.data.code !== 0) throw new Error(`TikTok API Error: ${res.data.message}`);

            return { external_id: res.data.data.adgroup_id };
        } catch (error) {
            this._handleError(error);
        }
    }

    // --- Creatives (Ads) ---
    async createCreative(advertiserId, data) {
        try {
            // Requires uploading video/image first to get image_id/video_id.
            // Assuming media_id is passed or handled via separate upload endpoint first.

            const payload = {
                advertiser_id: advertiserId,
                adgroup_id: data.external_adset_id,
                creatives: [{
                    ad_name: data.name,
                    ad_text: data.ad_text,
                    // image_ids: ...
                    // video_id: ...
                    landing_page_url: data.destination_url
                }]
            };

            const res = await this.client.post('/ad/create/', payload);
            if (res.data.code !== 0) throw new Error(`TikTok API Error: ${res.data.message}`);

            return { external_id: res.data.data.ad_ids[0] };
        } catch (error) {
            this._handleError(error);
        }
    }

    // --- Metrics (Ads) ---
    async getMetrics(advertiserId, campaignId) {
        try {
            // ... (keep existing)
            const res = await this.client.get('/report/integrated/get/', {
                params: {
                    advertiser_id: advertiserId,
                    report_type: 'BASIC',
                    data_level: 'AUCTION_CAMPAIGN',
                    dimensions: JSON.stringify(['campaign_id']),
                    metrics: JSON.stringify(['impressions', 'clicks', 'spend', 'conversion', 'real_time_conversion']),
                    filters: JSON.stringify([{ field_name: 'campaign_ids', filter_type: 'IN', filter_value: [campaignId] }]),
                    start_date: new Date().toISOString().split('T')[0],
                    end_date: new Date().toISOString().split('T')[0],
                }
            });

            if (res.data.code !== 0) {
                console.warn("TikTok Metrics Error:", res.data.message);
                return { impressions: 0, clicks: 0, spend: 0, conversions: 0, revenue: 0 };
            }

            const list = res.data.data.list;
            if (!list || list.length === 0) return { impressions: 0, clicks: 0, spend: 0, conversions: 0, revenue: 0 };

            const m = list[0].metrics;
            return {
                impressions: parseInt(m.impressions),
                clicks: parseInt(m.clicks),
                spend: parseFloat(m.spend),
                conversions: parseInt(m.conversion),
                revenue: 0
            };
        } catch (error) {
            console.warn("TikTok Metrics API implementation error", error.message);
            return { impressions: 0, clicks: 0, spend: 0, conversions: 0, revenue: 0 };
        }
    }

    // --- Organic Content ---
    async getProfile(advertiserId) {
        try {
            const res = await this.client.get('/advertiser/info/', {
                params: { advertiser_ids: JSON.stringify([advertiserId]) }
            });
            if (res.data.code !== 0 || !res.data.data.list[0]) return null;
            return {
                username: res.data.data.list[0].name,
                // Some TikTok APIs return 'display_name' or handle in different endpoints
                // For now, we take the name.
            };
        } catch (error) {
            return null;
        }
    }

    async getOrganicPosts(advertiserId, handle = 'user') {
        try {
            const res = await this.client.get('/video/list/', {
                params: { advertiser_id: advertiserId }
            });
            if (res.data.code !== 0) return [];
            return res.data.data.list.map(v => ({
                external_id: v.video_id,
                content: v.video_description,
                media_url: v.video_cover_url,
                post_url: `https://www.tiktok.com/@${handle}/video/${v.video_id}`,
                published_at: v.create_time
            }));
        } catch (error) {
            console.warn("TikTok Organic Fetch Error:", error.message);
            return [];
        }
    }

    async getPostInsights(advertiserId, videoId) {
        try {
            const res = await this.client.get('/video/query/', {
                params: {
                    advertiser_id: advertiserId,
                    video_ids: JSON.stringify([videoId])
                }
            });
            if (res.data.code !== 0 || !res.data.data.list[0]) return { likes: 0, comments: 0, shares: 0, reach: 0 };
            const v = res.data.data.list[0];
            return {
                likes: v.like_count || 0,
                comments: v.comment_count || 0,
                shares: v.share_count || 0,
                reach: v.view_count || 0
            };
        } catch (error) {
            return { likes: 0, comments: 0, shares: 0, reach: 0 };
        }
    }

    // --- Helpers ---
    _mapObjective(obj) {
        const map = {
            'Traffic': 'TRAFFIC',
            'Conversions': 'CONVERSIONS',
            'Awareness': 'REACH',
            'Lead Generation': 'LEAD_GENERATION',
            'Engagement': 'ENGAGEMENT'
        };
        return map[obj] || 'TRAFFIC';
    }

    _mapAge(min, max) {
        // TikTok uses specific age buckets. Simplified logic:
        return ["AGE_18_24", "AGE_25_34", "AGE_35_44", "AGE_45_54", "AGE_55_100"];
    }

    _handleError(error) {
        console.error("TikTok SDK Error Object:", JSON.stringify(error, Object.getOwnPropertyNames(error)));
        if (error.response) {
            throw new Error(`TikTok HTTP Error: ${error.response.status} ${JSON.stringify(error.response.data)}`);
        } else {
            throw error;
        }
    }
}
