-- Marketing Connections (Organic Social Accounts)
CREATE TABLE marketing_integrations (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    platform VARCHAR(20) NOT NULL, -- facebook, instagram, tiktok, twitter
    handle VARCHAR(100), -- @username
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    page_id VARCHAR(100), -- For Meta/Facebook/Instagram
    account_id VARCHAR(100), -- Platform Specific Account ID
    connected_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    UNIQUE(company_id, platform, handle)
);


CREATE TABLE marketing_posts (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    platform VARCHAR(20) NOT NULL,
    external_post_id VARCHAR(100) UNIQUE NOT NULL,
    content TEXT,
    media_url TEXT,
    post_url TEXT,
    published_at TIMESTAMP,
    likes_count INT DEFAULT 0,
    comments_count INT DEFAULT 0,
    shares_count INT DEFAULT 0,
    reach_count INT DEFAULT 0,
    linked_to_type VARCHAR(50),
    linked_to_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Performance Snapshots (for growth tracking)
CREATE TABLE marketing_performance_history (
    id BIGSERIAL PRIMARY KEY,
    integration_id BIGINT REFERENCES marketing_integrations(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    follower_count INT DEFAULT 0,
    engagement_rate DECIMAL(5,2),
    UNIQUE(integration_id, date)
);
