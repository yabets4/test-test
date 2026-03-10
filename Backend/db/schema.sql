-- Antigravity System Schema
-- Source: scripts/sql.sql (Updated with latest system & module versions)

-- ============================================================================
-- 🏛️ SYSTEM & MULTI-TENANCY
-- ============================================================================

-- Master Companies Table
CREATE TABLE IF NOT EXISTS companies (
    company_id VARCHAR(20) PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    token_secret VARCHAR(255),
    -- Counters (Legacy support - being phased out by UUIDs)
    next_user_number INT DEFAULT 0,
    next_customer_number INT DEFAULT 0,
    next_lead_number INT DEFAULT 0,
    next_asset_number INT DEFAULT 0,
    next_raw_material_number INT DEFAULT 0,
    next_attendance_number INT DEFAULT 0,
    next_tool_assignment_number INT DEFAULT 1,
    next_quote_number INT DEFAULT 0,
    next_order_number INT DEFAULT 0,
    next_employee_number INT DEFAULT 0,
    next_product_number INT DEFAULT 0,
    next_ap_invoice_number INT DEFAULT 0,
    next_ar_invoice_number INT NOT NULL DEFAULT 1,
    next_account_number INT NOT NULL DEFAULT 1,
    next_journal_number INT NOT NULL DEFAULT 1,
    next_budget_number INT NOT NULL DEFAULT 0
);

-- Company Profiles (Detailed metadata)
CREATE TABLE IF NOT EXISTS company_profiles (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    legal_name VARCHAR(255),
    registration_number VARCHAR(100),
    physical_address TEXT,
    default_currency VARCHAR(10),
    industry VARCHAR(100),
    business_model VARCHAR(100),
    pricing_tier VARCHAR(50),
    company_logo TEXT,
    tin_document TEXT,
    business_license TEXT,
    trade_license TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'Trial'
        CHECK (status IN ('Active', 'Suspended', 'Deactivated', 'Trial')),
    subscription_expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- SaaS Pricing & Billing
CREATE TABLE IF NOT EXISTS pricing_tiers (
    tier_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pricing_tier_versions (
    id BIGSERIAL PRIMARY KEY,
    tier_id VARCHAR(50) NOT NULL REFERENCES pricing_tiers(tier_id) ON DELETE CASCADE,
    version INT NOT NULL,
    monthly_price NUMERIC(14,2) NOT NULL DEFAULT 0,
    annual_price NUMERIC(14,2) NOT NULL DEFAULT 0,
    included_users INT NOT NULL DEFAULT 1,
    total_customer NUMERIC(14,2) NOT NULL DEFAULT 0,
    total_leads NUMERIC(14,2) NOT NULL DEFAULT 0,
    modules JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (tier_id, version)
);

CREATE TABLE IF NOT EXISTS payments (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    billing_contact_name VARCHAR(255),
    billing_email VARCHAR(255),
    billing_address TEXT,
    payment_method VARCHAR(50),
    payment_details VARCHAR(50),
    status VARCHAR(20) DEFAULT 'initiated' CHECK (status IN ('initiated', 'pending', 'confirmed', 'rejected', 'expired')),
    amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'ETB',
    pricing_tier_id VARCHAR(50) REFERENCES pricing_tiers(tier_id),
    pricing_version INT,
    transaction_reference VARCHAR(100),
    proof_url TEXT,
    starts_at TIMESTAMP,
    expires_at TIMESTAMP,
    reviewed_by VARCHAR(50), -- Admin ID
    rejection_reason TEXT,
    duration_months INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- AI System Audit
CREATE TABLE IF NOT EXISTS financial_ai_logs (
  id BIGSERIAL PRIMARY KEY,
  company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
  event_type VARCHAR(100) NOT NULL,
  context_snapshot JSONB NOT NULL,
  recommendation_text TEXT NOT NULL,
  approved_by VARCHAR(50) NULL,
  status VARCHAR(20) DEFAULT 'Pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AI Configurations (Gemini/OpenAI Keys)
CREATE TABLE IF NOT EXISTS ai_configurations (
    company_id VARCHAR(20) PRIMARY KEY REFERENCES companies(company_id) ON DELETE CASCADE,
    gemini_api_key TEXT,
    openai_api_key TEXT,
    anthropic_api_key TEXT,
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 🔐 USER ACCESS & SECURITY
-- ============================================================================

-- Tenant Users
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    user_id VARCHAR(50) NOT NULL,
    is_system_admin BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (company_id, user_id)
);

-- User Profiles
CREATE TABLE IF NOT EXISTS user_profiles (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    password TEXT NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('owner','sub_admin','staff')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (company_id, user_id) REFERENCES users(company_id, user_id) ON DELETE CASCADE
);

-- 🛡️ RBAC (Role Based Access Control)
CREATE TABLE IF NOT EXISTS roles (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS permissions (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS rbac (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    user_id VARCHAR(50) NOT NULL,
    roles JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (company_id, user_id),
    FOREIGN KEY (company_id, user_id) REFERENCES users(company_id, user_id) ON DELETE CASCADE
);

-- System Admin Access
CREATE TABLE IF NOT EXISTS admin_users (
    id BIGSERIAL PRIMARY KEY,
    user_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    password TEXT NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 📍 CORE INFRASTRUCTURE
-- ============================================================================

-- Warehouse/Branch Locations
CREATE TABLE IF NOT EXISTS locations (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    name VARCHAR(255),
    address TEXT,
    contact VARCHAR(100),
    operational_hours VARCHAR(100),
    lat DOUBLE PRECISION,
    lon DOUBLE PRECISION,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (company_id, name)
);

-- Audit/System Logging
CREATE TABLE IF NOT EXISTS system_logs (
    id BIGSERIAL PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT NOW(),
    level VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    context JSONB
);

CREATE TABLE IF NOT EXISTS api_request_counts (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    request_count BIGINT DEFAULT 1,
    last_request TIMESTAMP DEFAULT NOW(),
    UNIQUE (company_id, user_id),
    FOREIGN KEY (company_id, user_id) REFERENCES users(company_id, user_id) ON DELETE CASCADE
);
