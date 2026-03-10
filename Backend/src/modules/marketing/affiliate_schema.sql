-- 0. Affiliate Tiers (User-Defined)
CREATE TABLE IF NOT EXISTS marketing_affiliate_tiers (
    tier_id SERIAL PRIMARY KEY,
    company_id VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    commission_rate DECIMAL(10, 2) DEFAULT 0, -- Default rate for this tier
    min_sales_threshold DECIMAL(15, 2) DEFAULT 0, -- Min sales to reach this tier
    color_code VARCHAR(50) DEFAULT 'violet',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 1. Affiliate Sales Entities (Dynamic Profiles)
CREATE TABLE IF NOT EXISTS marketing_affiliates (
    affiliate_id SERIAL PRIMARY KEY,
    company_id VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    organization VARCHAR(255),
    type VARCHAR(50),
    tier VARCHAR(50), -- Remains for backward compat/display name
    tier_id INT REFERENCES marketing_affiliate_tiers(tier_id), 
    parent_affiliate_id INT REFERENCES marketing_affiliates(affiliate_id), -- For Override Layer
    territory VARCHAR(255), -- Exclusivity Zone
    contact_info JSONB, -- email, phone, social handles, followers
    metadata JSONB, -- Type-specific data (e.g. platform for influencers, registration for shops)
    payment_method JSONB, -- bank details, account credit info
    status VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Active', 'Suspended')),
    referral_code VARCHAR(100) UNIQUE NOT NULL,
    commission_balance DECIMAL(15, 2) DEFAULT 0, -- Current ledger balance
    total_sales_generated DECIMAL(15, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Multi-Layer Commission Rules
CREATE TABLE IF NOT EXISTS marketing_affiliate_rules (
    rule_id SERIAL PRIMARY KEY,
    company_id VARCHAR(50) NOT NULL,
    affiliate_id INT REFERENCES marketing_affiliates(affiliate_id) ON DELETE CASCADE,
    tier_id INT REFERENCES marketing_affiliate_tiers(tier_id), -- Link to dynamic tier
    product_category_id INT, -- If rule is category-specific
    commission_type VARCHAR(20) CHECK (commission_type IN ('Percentage', 'Fixed', 'Override')),
    rate DECIMAL(10, 2) NOT NULL,
    min_volume_threshold DECIMAL(15, 2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    valid_from TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    valid_until TIMESTAMP
);

-- 3. Product-Level Commission & Margin Protection
CREATE TABLE IF NOT EXISTS marketing_affiliate_product_overrides (
    override_id SERIAL PRIMARY KEY,
    company_id VARCHAR(50) NOT NULL,
    product_id INT NOT NULL,
    max_commission_rate DECIMAL(10, 2), -- Cap commission for low-margin items
    is_eligible BOOLEAN DEFAULT TRUE, -- Disable affiliate attribution for certain items
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Hybrid Attribution & Commissions tracking
CREATE TABLE IF NOT EXISTS marketing_affiliate_commissions (
    commission_id SERIAL PRIMARY KEY,
    company_id VARCHAR(50) NOT NULL,
    affiliate_id INT REFERENCES marketing_affiliates(affiliate_id) ON DELETE CASCADE,
    order_id INT, 
    quote_id INT,
    item_id INT, -- If commission is product-granular
    sale_amount DECIMAL(15, 2) NOT NULL,
    commission_amount DECIMAL(15, 2) NOT NULL,
    layer VARCHAR(20) DEFAULT 'Direct' CHECK (layer IN ('Direct', 'Tier_Bonus', 'Override')),
    status VARCHAR(20) DEFAULT 'Locked' CHECK (status IN ('Locked', 'Unlocked', 'Paid', 'Cancelled')),
    unlock_at TIMESTAMP,
    notes TEXT, -- For manual tagging audit trail
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Affiliate Ledger (Accounting Layer)
CREATE TABLE IF NOT EXISTS marketing_affiliate_ledger (
    entry_id SERIAL PRIMARY KEY,
    company_id VARCHAR(50) NOT NULL,
    affiliate_id INT REFERENCES marketing_affiliates(affiliate_id) ON DELETE CASCADE,
    type VARCHAR(20) CHECK (type IN ('Credit', 'Debit', 'Payout')),
    amount DECIMAL(15, 2) NOT NULL,
    balance_after DECIMAL(15, 2) NOT NULL,
    reference_id INT, -- Cross-ref to commission_id or payout_id
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Payout History
CREATE TABLE IF NOT EXISTS marketing_affiliate_payouts (
    payout_id SERIAL PRIMARY KEY,
    company_id VARCHAR(50) NOT NULL,
    affiliate_id INT REFERENCES marketing_affiliates(affiliate_id) ON DELETE CASCADE,
    amount DECIMAL(15, 2) NOT NULL,
    payout_method VARCHAR(100),
    reference_number VARCHAR(100),
    status VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Processing', 'Completed', 'Failed')),
    processed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CRM Integration
ALTER TABLE orders ADD COLUMN IF NOT EXISTS affiliate_id INT;
ALTER TABLE quotes ADD COLUMN IF NOT EXISTS affiliate_id INT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS attribution_source VARCHAR(50); -- 'Code', 'Manual', 'Phone_Match'
