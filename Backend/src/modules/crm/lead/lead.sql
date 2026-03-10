CREATE TABLE IF NOT EXISTS leads (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    customer_id VARCHAR(20),
    lead_id VARCHAR(20) NOT NULL,  -- LEAD-XX
    lead_type VARCHAR(20) NOT NULL CHECK (lead_type IN ('Individual', 'Company')),
    name VARCHAR(255) NOT NULL,
    primary_phone VARCHAR(50) NOT NULL,
    password_hash VARCHAR(255) DEFAULT '0000',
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



-- Table for storing web scraping results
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