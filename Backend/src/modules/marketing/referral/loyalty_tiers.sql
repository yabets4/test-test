-- 7. Loyalty Tiers configuration
CREATE TABLE IF NOT EXISTS marketing_loyalty_tiers (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    tier_id BIGSERIAL,
    name VARCHAR(50) NOT NULL, -- e.g. Bronze, Silver, Gold, Platinum
    min_points INT NOT NULL,
    benefits TEXT,
    multiplier NUMERIC(3, 2) DEFAULT 1.0, -- Point multiplier for this tier
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, tier_id),
    UNIQUE(company_id, name)
);

-- Insert some default tiers
INSERT INTO marketing_loyalty_tiers (company_id, name, min_points, benefits, multiplier)
SELECT company_id, 'Bronze', 0, 'Basic membership benefits', 1.0 FROM companies
ON CONFLICT DO NOTHING;

INSERT INTO marketing_loyalty_tiers (company_id, name, min_points, benefits, multiplier)
SELECT company_id, 'Silver', 1000, '5% extra points on all purchases', 1.05 FROM companies
ON CONFLICT DO NOTHING;

INSERT INTO marketing_loyalty_tiers (company_id, name, min_points, benefits, multiplier)
SELECT company_id, 'Gold', 5000, '10% extra points, priority support', 1.10 FROM companies
ON CONFLICT DO NOTHING;
