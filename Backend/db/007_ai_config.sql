-- AI Configuration Table
CREATE TABLE IF NOT EXISTS ai_configurations (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    gemini_api_key TEXT,
    openai_api_key TEXT,
    anthropic_api_key TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (company_id)
);

-- Index for fast lookup by company_id
CREATE INDEX IF NOT EXISTS idx_ai_configurations_company_id ON ai_configurations (company_id);
