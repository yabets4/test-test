-- Tax Settings and Filings

CREATE TABLE IF NOT EXISTS tax_settings (
    company_id VARCHAR(20) NOT NULL,
    id VARCHAR(50) NOT NULL DEFAULT 'default',
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, id),
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tax_filings (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    period VARCHAR(20) NOT NULL,
    total_tax NUMERIC(14,2) DEFAULT 0,
    data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tax_filings_company ON tax_filings(company_id);
