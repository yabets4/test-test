-- Ad Integrations (Platform Connections)
CREATE TABLE ad_integrations (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    platform VARCHAR(20) NOT NULL, -- meta, tiktok, google
    access_token TEXT NOT NULL, -- Encrypted
    refresh_token TEXT, -- Encrypted
    account_id VARCHAR(100),
    page_id VARCHAR(100), -- For Meta/Facebook/Instagram
    handle VARCHAR(100), -- For TikTok/Social handle
    pixel_id VARCHAR(100),
    catalog_id VARCHAR(100),
    shop_id VARCHAR(100),
    webhook_secret VARCHAR(255),
    connected_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    token_expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    UNIQUE(company_id, platform)
);

-- Ad Campaigns (Multi-platform)
CREATE TABLE ad_campaigns (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    campaign_id VARCHAR(50) UNIQUE NOT NULL,
    platform VARCHAR(20) DEFAULT 'meta', -- meta, tiktok, google
    name VARCHAR(255) NOT NULL,
    objective VARCHAR(50) NOT NULL,
    budget_type VARCHAR(20) NOT NULL,
    budget_amount DECIMAL(10,2) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    status VARCHAR(20) DEFAULT 'Active',
    external_campaign_id VARCHAR(100), -- Platform's Campaign ID
    optimization_goal VARCHAR(50), -- For Bid Optimization
    bid_strategy VARCHAR(50), -- For Bid Optimization
    is_ab_test BOOLEAN DEFAULT false, -- For A/B Testing
    budget_pacing_alert_threshold DECIMAL(5,2), -- % used to trigger alert
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Ad Sets
CREATE TABLE ad_sets (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    campaign_id VARCHAR(50) NOT NULL REFERENCES ad_campaigns(campaign_id) ON DELETE CASCADE,
    adset_id VARCHAR(50) UNIQUE NOT NULL,
    platform VARCHAR(20) DEFAULT 'meta',
    name VARCHAR(255) NOT NULL,
    target_location VARCHAR(255) NOT NULL,
    age_min INT DEFAULT 18,
    age_max INT DEFAULT 65,
    gender VARCHAR(20) DEFAULT 'All',
    external_adset_id VARCHAR(100), -- Platform's Ad Set ID
    ab_test_group VARCHAR(50), -- 'A' or 'B' etc.
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Ad Creatives
CREATE TABLE ad_creatives (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    adset_id VARCHAR(50) NOT NULL REFERENCES ad_sets(adset_id) ON DELETE CASCADE,
    creative_id VARCHAR(50) UNIQUE NOT NULL,
    platform VARCHAR(20) DEFAULT 'meta',
    name VARCHAR(255) NOT NULL,
    format VARCHAR(50) NOT NULL,
    media_url TEXT,
    ad_text TEXT NOT NULL,
    headline VARCHAR(255) NOT NULL,
    destination_url TEXT NOT NULL,
    external_creative_id VARCHAR(100), -- Platform's Creative ID
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Campaign Metrics
CREATE TABLE campaign_metrics (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    campaign_id VARCHAR(50) NOT NULL REFERENCES ad_campaigns(campaign_id) ON DELETE CASCADE,
    platform VARCHAR(20) DEFAULT 'meta',
    date DATE NOT NULL,
    impressions BIGINT DEFAULT 0,
    clicks BIGINT DEFAULT 0,
    conversions BIGINT DEFAULT 0,
    spend DECIMAL(10,2) DEFAULT 0,
    revenue DECIMAL(10,2) DEFAULT 0,
    cpa DECIMAL(10,2),
    roas DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(campaign_id, date)
);

-- Webhook Events (for real-time updates)
CREATE TABLE webhook_events (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20), -- Nullable if generic event
    platform VARCHAR(20) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    processed BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Ad Recommendations (AI/Rule-based)
CREATE TABLE ad_recommendations (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    campaign_id VARCHAR(50) REFERENCES ad_campaigns(campaign_id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'Bid Optimization', 'Budget Alert', 'Creative Fatigue'
    suggestion TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'Pending', -- Pending, Applied, Dismissed
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_ad_campaigns_company ON ad_campaigns(company_id);
CREATE INDEX idx_ad_sets_campaign ON ad_sets(campaign_id);
CREATE INDEX idx_ad_creatives_adset ON ad_creatives(adset_id);
CREATE INDEX idx_campaign_metrics_campaign_date ON campaign_metrics(campaign_id, date);
CREATE INDEX idx_webhook_events_processed ON webhook_events(processed);
