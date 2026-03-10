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
    estimated_overhead DECIMAL(12,2),
    estimated_overhead_units DECIMAL(10,2),
    estimated_material_cost DECIMAL(12,2),
    raw_materials_snapshot JSONB,
    estimated_profit_margin DECIMAL(5,2),
    billing_address TEXT,
    shipping_address TEXT,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    total_amount DECIMAL(15,2) DEFAULT 0,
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





CREATE INDEX IF NOT EXISTS idx_quotes_company_status
ON quotes (company_id, status);

CREATE INDEX IF NOT EXISTS idx_quotes_company_customer
ON quotes (company_id, customer_id);

CREATE INDEX IF NOT EXISTS idx_quotes_company_opportunity
ON quotes (company_id, opportunity_id);

CREATE INDEX IF NOT EXISTS idx_quotes_company_lead
ON quotes (company_id, lead_id);

CREATE INDEX IF NOT EXISTS idx_quotes_company_expiration
ON quotes (company_id, expiration_date);

CREATE INDEX IF NOT EXISTS idx_quotes_company_created_at
ON quotes (company_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_quotes_coupon_code
ON quotes (company_id, coupon_code);