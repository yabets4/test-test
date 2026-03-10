-- Unified Table for All CRM-related Attachments
-- This handles files for Leads, Quotes, Orders, etc.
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
