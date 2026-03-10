-- Marketing Module Schema

-- 1. Campaigns
CREATE TABLE marketing_campaigns (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    campaign_id BIGSERIAL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL, -- Promotion, Referral, Re-engagement, Loyalty, Announcement
    start_date DATE,
    end_date DATE,
    budget NUMERIC(15, 2),
    status VARCHAR(20) DEFAULT 'Draft', -- Draft, Active, Paused, Completed
    channels JSONB, -- ['SMS', 'Email', 'Telegram', 'In-app']
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, campaign_id)
);

-- 2. Segmentation
CREATE TABLE marketing_segments (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    segment_id BIGSERIAL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(20) DEFAULT 'Dynamic', -- Static, Dynamic
    rules JSONB, -- For dynamic segments
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, segment_id)
);

CREATE TABLE marketing_segment_members (
    company_id VARCHAR(20) NOT NULL,
    segment_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, segment_id, customer_id),
    FOREIGN KEY (company_id, segment_id) REFERENCES marketing_segments(company_id, segment_id) ON DELETE CASCADE
);

-- 3. Automation Rules
CREATE TABLE marketing_automation_rules (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    rule_id BIGSERIAL,
    name VARCHAR(255) NOT NULL,
    trigger_type VARCHAR(50) NOT NULL, -- LeadCreated, OrderCompleted, Inactivity, ReferralCompleted
    trigger_config JSONB,
    actions JSONB, -- [{type: 'SendSMS', template_id: 1, delay_days: 7}]
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, rule_id)
);

-- 4. Referral & Loyalty
CREATE TABLE marketing_referrals (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    referral_id BIGSERIAL,
    referrer_id BIGINT NOT NULL, -- Customer ID
    referred_id BIGINT, -- Customer ID (when converted)
    referral_code VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'Pending', -- Pending, Approved, Redeemed
    reward_type VARCHAR(20), -- Discount, Cash, Points
    reward_value NUMERIC(15, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, referral_id)
);

CREATE TABLE marketing_loyalty_points (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    customer_id BIGINT NOT NULL,
    points_balance INT DEFAULT 0,
    tier_level VARCHAR(20) DEFAULT 'Bronze',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, customer_id)
);

CREATE TABLE marketing_loyalty_transactions (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    transaction_id BIGSERIAL,
    customer_id BIGINT NOT NULL,
    points INT NOT NULL,
    type VARCHAR(20), -- Earned, Redeemed, Expired
    reference_type VARCHAR(50), -- Order, Referral, Promotion
    reference_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, transaction_id)
);

-- 5. Promotion & Coupons
CREATE TABLE marketing_coupons (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    coupon_id BIGSERIAL,
    code VARCHAR(50) NOT NULL,
    discount_type VARCHAR(20) NOT NULL, -- Percentage, Fixed
    discount_value NUMERIC(15, 2) NOT NULL,
    valid_from TIMESTAMP,
    valid_until TIMESTAMP,
    usage_limit INT,
    used_count INT DEFAULT 0,
    min_purchase_amount NUMERIC(15, 2),
    is_active BOOLEAN DEFAULT true,
    PRIMARY KEY (company_id, coupon_id),
    UNIQUE(company_id, code)
);

-- 6. Templates
CREATE TABLE marketing_templates (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    template_id BIGSERIAL,
    name VARCHAR(255) NOT NULL,
    channel VARCHAR(20) NOT NULL, -- SMS, Email, Telegram
    language VARCHAR(10) DEFAULT 'en', -- en, am
    subject VARCHAR(255),
    content TEXT NOT NULL,
    variables JSONB, -- List of supported variables like {{customer_name}}
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, template_id)
);
