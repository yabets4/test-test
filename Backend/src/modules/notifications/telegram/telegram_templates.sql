-- Telegram Templates Table
CREATE TABLE IF NOT EXISTS telegram_templates (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    variables JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_telegram_templates_company ON telegram_templates(company_id);

-- Add sample templates
INSERT INTO telegram_templates (company_id, name, content, variables)
SELECT company_id, 'Welcome Message', 'Hello {name}! Welcome to our Telegram bot. We are excited to have you here.', '["name"]'::jsonb
FROM companies LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO telegram_templates (company_id, name, content, variables)
SELECT company_id, 'Order Update', 'Your order #{order_id} status has been updated to: {status}', '["order_id", "status"]'::jsonb
FROM companies LIMIT 1
ON CONFLICT DO NOTHING;
