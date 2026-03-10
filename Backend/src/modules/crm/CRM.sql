CREATE TABLE IF NOT EXISTS leads (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    customer_id VARCHAR(20),
    lead_id VARCHAR(20) NOT NULL,  -- LEAD-XX
    lead_type VARCHAR(20) NOT NULL CHECK (lead_type IN ('Individual', 'Company')),
    name VARCHAR(255) NOT NULL,
    primary_phone VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    billing_address TEXT,
    shipping_address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    contact_person_name VARCHAR(255),
    contact_person_number VARCHAR(255),
    contact_person_job VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, lead_id)
);

CREATE TABLE IF NOT EXISTS leads_profile (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    lead_id VARCHAR(20) NOT NULL,
    assigned_to VARCHAR(100) NOT NULL,
    lead_source VARCHAR(100) NOT NULL,
    referred_by VARCHAR(100),
    status VARCHAR(50) NOT NULL DEFAULT 'New',
    priority VARCHAR(20) NOT NULL DEFAULT 'Medium',
    service_requested VARCHAR(255) NOT NULL,
    notes TEXT,
    lead_score INT DEFAULT 0,
    score_updated_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id, lead_id)
      REFERENCES leads(company_id, lead_id)
      ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS scraped_data (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    content TEXT,
    ai_summary TEXT,
    emails TEXT,
    phones TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Table for tracking lead score changes over time
CREATE TABLE IF NOT EXISTS lead_scoring_history (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    lead_id VARCHAR(20) NOT NULL,
    old_score INT,
    new_score INT,
    score_breakdown JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (company_id, lead_id)
      REFERENCES leads(company_id, lead_id)
      ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_leads_profile_score ON leads_profile(lead_score DESC);
CREATE INDEX IF NOT EXISTS idx_scraped_data_company ON scraped_data(company_id);
CREATE INDEX IF NOT EXISTS idx_lead_scoring_history_lead ON lead_scoring_history(company_id, lead_id);

CREATE TABLE IF NOT EXISTS opportunities (
    company_id VARCHAR(50) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    opportunity_id VARCHAR(20) NOT NULL, -- OPP-XX
    title VARCHAR(255) NOT NULL,
    customer_id VARCHAR(20), -- Nullable if it's a lead
    lead_id VARCHAR(20),     -- Nullable if it's an existing customer
    assigned_to VARCHAR(100), -- employee_id
    service_requested VARCHAR(255),
    expected_close_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, opportunity_id),
    FOREIGN KEY (company_id, customer_id) REFERENCES customers(company_id, customer_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, lead_id) REFERENCES leads(company_id, lead_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_opportunities_company ON opportunities(company_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_customer ON opportunities(company_id, customer_id);


CREATE TABLE IF NOT EXISTS quotes (
    company_id VARCHAR(20) NOT NULL 
        REFERENCES companies(company_id) ON DELETE CASCADE,
    lead_id VARCHAR(20),            -- link to LEAD-XX (Optional now)
    customer_id VARCHAR(20),        -- CUS-XX
    opportunity_id VARCHAR(20),     -- OPP-XX
    quote_id VARCHAR(20) NOT NULL,  -- QUO-XX
    service_inquired VARCHAR(255) NOT NULL,
    discount_percent DECIMAL(5,2),
    tax_rate DECIMAL(5,2) DEFAULT 15.00,
    expiration_date DATE NOT NULL,
    internal_margin_percent DECIMAL(5,2),
    version INT DEFAULT 1,
    status VARCHAR(50) DEFAULT 'Draft',
    payment_terms VARCHAR(255) NOT NULL,
    delivery_terms VARCHAR(255) NOT NULL,
    warranty_information TEXT,
    legal_terms TEXT,
    coupon_code VARCHAR(32),
    coupon_discount_amount DECIMAL(12,2) DEFAULT 0,
    estimated_labor_cost DECIMAL(12,2),
    estimated_labor_hours DECIMAL(10,2),
    estimated_overhead DECIMAL(12,2),
    estimated_overhead_units DECIMAL(10,2),
    estimated_material_cost DECIMAL(12,2),
    raw_materials_snapshot JSONB,
    estimated_profit_margin DECIMAL(5,2),
    billing_address TEXT,
    shipping_address TEXT,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, quote_id),
    FOREIGN KEY (company_id, lead_id)
        REFERENCES leads(company_id, lead_id)
        ON DELETE SET NULL,
    FOREIGN KEY (company_id, customer_id)
        REFERENCES customers(company_id, customer_id)
        ON DELETE CASCADE,
    FOREIGN KEY (company_id, opportunity_id)
        REFERENCES opportunities(company_id, opportunity_id)
        ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS quote_items (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    quote_id VARCHAR(20) NOT NULL,
    product_id VARCHAR(32),
    sku VARCHAR(64),
    product_name VARCHAR(255) NOT NULL, 
    quantity INT DEFAULT 1,
    unit_price DECIMAL(12,2) DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id, quote_id)
      REFERENCES quotes(company_id, quote_id)
      ON DELETE CASCADE
);

-- Unified Table for All CRM-related Attachments
CREATE TABLE IF NOT EXISTS crm_attachments (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    entity_type VARCHAR(50) NOT NULL, -- 'Lead', 'Quote', 'Order'
    entity_id VARCHAR(32) NOT NULL,
    file_url TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INT,
    
    -- Performance index
    UNIQUE(company_id, entity_type, entity_id, file_url)
);

CREATE INDEX IF NOT EXISTS idx_crm_attachments_lookup ON crm_attachments(company_id, entity_type, entity_id);
