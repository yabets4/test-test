-- Payment Terms Table
CREATE TABLE IF NOT EXISTS payment_terms (
    payment_term_id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    term_name VARCHAR(100) NOT NULL,
    description TEXT,
    days INT, 
    late_fee_percentage DECIMAL(5,2) DEFAULT 0,
    grace_period_days INT DEFAULT 0,
    dispute_window_days INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INT,
    updated_by INT,
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE,
    UNIQUE(company_id, term_name)
);

-- Payment Term Milestones (for multi-stage payments)
CREATE TABLE IF NOT EXISTS payment_term_milestones (
    milestone_id SERIAL PRIMARY KEY,
    payment_term_id INT NOT NULL,
    milestone_name VARCHAR(100) NOT NULL,
    percentage DECIMAL(5,2) NOT NULL, -- e.g., 30.00 for 30%
    days_offset INT DEFAULT 0, -- Days relative to trigger
    trigger_event VARCHAR(50) DEFAULT 'ORDER_DATE', -- ORDER_DATE, DELIVERY_DATE, INVOICE_DATE
    description TEXT,
    FOREIGN KEY (payment_term_id) REFERENCES payment_terms(payment_term_id) ON DELETE CASCADE
);

-- Delivery Terms Table
CREATE TABLE IF NOT EXISTS delivery_terms (
    delivery_term_id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    term_code VARCHAR(50) NOT NULL, 
    term_name VARCHAR(100) NOT NULL,
    description TEXT,
    lead_time_days INT DEFAULT 0,
    partial_delivery_allowed BOOLEAN DEFAULT true,
    min_fill_rate_percentage DECIMAL(5,2) DEFAULT 100.00,
    delay_penalty_percentage DECIMAL(5,2) DEFAULT 0,
    claim_window_days INT DEFAULT 7,
    
    is_active BOOLEAN DEFAULT true,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INT,
    updated_by INT,
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE,
    UNIQUE(company_id, term_code)
);


-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_payment_terms_company ON payment_terms(company_id);
CREATE INDEX IF NOT EXISTS idx_payment_terms_active ON payment_terms(company_id, is_active);
CREATE INDEX IF NOT EXISTS idx_delivery_terms_company ON delivery_terms(company_id);
CREATE INDEX IF NOT EXISTS idx_delivery_terms_active ON delivery_terms(company_id, is_active);

