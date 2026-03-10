CREATE TABLE IF NOT EXISTS opportunities (
    company_id VARCHAR(50) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    opportunity_id VARCHAR(20) NOT NULL, -- OPP-XX
    title VARCHAR(255) NOT NULL,
    customer_id VARCHAR(20), -- Nullable if it's a lead
    lead_id VARCHAR(20),     -- Nullable if it's an existing customer
    assigned_to VARCHAR(100), -- employee_id
    service_requested VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Open',
    probability DECIMAL(5,2) DEFAULT 0,
    expected_revenue DECIMAL(15,2) DEFAULT 0,
    expected_close_date DATE,
    notes TEXT,
    items JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, opportunity_id),
    FOREIGN KEY (company_id, customer_id) REFERENCES customers(company_id, customer_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, lead_id) REFERENCES leads(company_id, lead_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_opportunities_company ON opportunities(company_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_customer ON opportunities(company_id, customer_id);
