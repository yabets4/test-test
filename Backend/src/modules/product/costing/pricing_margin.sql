-- Pricing & Margin Control Schema
-- Connects manufacturing costs to sales decisions

CREATE TABLE IF NOT EXISTS pricing_margin_rules (
  id SERIAL PRIMARY KEY,
  company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
  rule_id VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  target_type VARCHAR(50) NOT NULL, -- 'Global', 'Category', 'Product', 'CustomerGroup'
  target_id VARCHAR(50), -- e.g., product_id or category_name
  min_margin_percent NUMERIC(5, 2) NOT NULL,
  ideal_margin_percent NUMERIC(5, 2),
  auto_approve BOOLEAN DEFAULT TRUE, -- If margin > threshold, no approval needed
  status VARCHAR(20) DEFAULT 'Active', -- 'Active', 'Inactive'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(company_id, rule_id)
);

CREATE TABLE IF NOT EXISTS quote_margin_audits (
  id SERIAL PRIMARY KEY,
  company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
  quote_id VARCHAR(50) NOT NULL,
  version INT NOT NULL,
  calculated_cost NUMERIC(15, 2) NOT NULL, -- Total manufacturing cost
  quote_total NUMERIC(15, 2) NOT NULL, -- Total sale price before tax
  margin_amount NUMERIC(15, 2) NOT NULL,
  margin_percent NUMERIC(5, 2) NOT NULL,
  status VARCHAR(20) NOT NULL, -- 'Healthy', 'Warning', 'Critical'
  breakdown JSONB, -- Detailed breakdown: { materials: X, labor: Y, overhead: Z, commission: W }
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_pricing_rules_company ON pricing_margin_rules(company_id);
CREATE INDEX IF NOT EXISTS idx_quote_audits_company_quote ON quote_margin_audits(company_id, quote_id);
