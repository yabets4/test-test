-- Create new unified attachments table
CREATE TABLE IF NOT EXISTS crm_attachments (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    entity_type VARCHAR(50) NOT NULL CHECK (entity_type IN ('Lead', 'Customer', 'Opportunity', 'Quote', 'Order', 'QuoteItem', 'OrderItem', 'Product')),
    entity_id VARCHAR(50) NOT NULL, -- Flexible ID to match LEAD-XX, QUO-XX, etc.
    file_url TEXT NOT NULL,
    file_type VARCHAR(50),
    description TEXT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(20) -- Optional, user_id
);

-- Index for fast lookup
CREATE INDEX IF NOT EXISTS idx_crm_attachments_entity ON crm_attachments(company_id, entity_type, entity_id);

-- Migrate Leads Attachments
DO $$ 
BEGIN 
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename  = 'leads_attachments') THEN
        INSERT INTO crm_attachments (company_id, entity_type, entity_id, file_url, description, uploaded_at)
        SELECT company_id, 'Lead', lead_id, file_url, description, uploaded_at FROM leads_attachments;
    END IF;
END $$;

-- Migrate Quote Attachments
DO $$ 
BEGIN 
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename  = 'quote_attachments') THEN
        INSERT INTO crm_attachments (company_id, entity_type, entity_id, file_url, description, uploaded_at)
        SELECT company_id, 'Quote', quote_id, file_url, description, uploaded_at FROM quote_attachments;
    END IF;
END $$;

-- Migrate Quote Item Attachments
DO $$ 
BEGIN 
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename  = 'quote_item_attachments') THEN
        INSERT INTO crm_attachments (company_id, entity_type, entity_id, file_url, file_type, description, uploaded_at)
        SELECT company_id, 'QuoteItem', quote_item_id::TEXT, file_url, file_type, description, uploaded_at FROM quote_item_attachments;
    END IF;
END $$;

-- Migrate Order Attachments
DO $$ 
BEGIN 
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename  = 'order_attachments') THEN
        INSERT INTO crm_attachments (company_id, entity_type, entity_id, file_url, description, uploaded_at)
        SELECT company_id, 'Order', order_id, file_url, description, uploaded_at FROM order_attachments;
    END IF;
END $$;