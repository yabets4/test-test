-- Migration: Extend payments table for production-grade system

-- 1. Add new columns to payments table
ALTER TABLE payments
    ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'initiated' CHECK (status IN ('initiated', 'pending', 'confirmed', 'rejected', 'expired')),
    ADD COLUMN IF NOT EXISTS amount DECIMAL(12,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS currency VARCHAR(3) DEFAULT 'ETB',
    ADD COLUMN IF NOT EXISTS pricing_tier_id VARCHAR(20) REFERENCES pricing_tiers(tier_id),
    ADD COLUMN IF NOT EXISTS pricing_version INT,
    ADD COLUMN IF NOT EXISTS transaction_reference VARCHAR(100),
    ADD COLUMN IF NOT EXISTS proof_url TEXT,
    ADD COLUMN IF NOT EXISTS starts_at TIMESTAMP,
    ADD COLUMN IF NOT EXISTS expires_at TIMESTAMP,
    ADD COLUMN IF NOT EXISTS reviewed_by VARCHAR(50), -- Admin ID
    ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
    ADD COLUMN IF NOT EXISTS duration_months INT DEFAULT 1;

-- 2. Add foreign key for pricing version if not redundant (composite FK)
-- Note: referencing pricing_tier_versions(tier_id, version) requires a unique constraint on those columns which exists.
ALTER TABLE payments
    ADD CONSTRAINT fk_payments_pricing_version
    FOREIGN KEY (pricing_tier_id, pricing_version)
    REFERENCES pricing_tier_versions(tier_id, version);

-- 3. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_payments_company_status ON payments(company_id, status);
CREATE INDEX IF NOT EXISTS idx_payments_expires_at ON payments(expires_at);
