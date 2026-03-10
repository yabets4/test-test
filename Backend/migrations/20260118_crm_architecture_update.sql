-- 0. Ensure customer_id is Unique (Required for FK)
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'unique_customer_id') THEN ALTER TABLE customers ADD CONSTRAINT unique_customer_id UNIQUE (customer_id); END IF; END $$;

-- 1. Create Opportunities Table
CREATE TABLE IF NOT EXISTS opportunities (
    id SERIAL PRIMARY KEY,
    opportunity_id VARCHAR(50) NOT NULL,
    company_id INT NOT NULL,
    customer_id VARCHAR(50) REFERENCES customers(customer_id), -- Linked to a validated customer
    name VARCHAR(255) NOT NULL, -- e.g., "500 Unit Order for Product X"
    lead_source VARCHAR(100), -- Where did this come from?
    stage VARCHAR(50) DEFAULT 'Prospecting', -- Prospecting, Qualification, Proposal, Negotiation, Closed Won, Closed Lost
    probability DECIMAL(5,2) DEFAULT 0, -- 0-100%
    expected_value DECIMAL(15,2) DEFAULT 0,
    currency VARCHAR(10) DEFAULT 'ETB',
    expected_close_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(company_id, opportunity_id)
);

-- 2. Update Companies to track Opportunity ID numbering
ALTER TABLE companies ADD COLUMN IF NOT EXISTS next_opportunity_number INT DEFAULT 1;

-- 3. Update Quotes to link to Customer and Opportunity
ALTER TABLE quotes 
    ADD COLUMN IF NOT EXISTS customer_id VARCHAR(50),
    ADD COLUMN IF NOT EXISTS opportunity_id VARCHAR(50);

-- 4. Update Orders to link to Customer
ALTER TABLE orders 
    ADD COLUMN IF NOT EXISTS customer_id VARCHAR(50);

-- 5. Add Foreign Key constraints (optional but recommended if IDs are consistent)
-- Note: We are using string IDs (VARCHAR) so standard FKs might need composite keys if company_id is part of the key.
-- Assumes application layer handles integrity or we add composite FKs later.

-- Data Fix (Optional): migrate existing Lead IDs to Customer IDs if they match a pattern, or leave null for manual fixing.
-- UPDATE quotes SET customer_id = lead_id WHERE lead_id LIKE 'CUS-%';
-- UPDATE orders SET customer_id = lead_id WHERE lead_id LIKE 'CUS-%';