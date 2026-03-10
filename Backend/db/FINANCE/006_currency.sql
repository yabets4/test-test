-- Currency management tables

CREATE TABLE IF NOT EXISTS currencies (
  company_id VARCHAR(20) NOT NULL,
  id VARCHAR(50) NOT NULL,
  code VARCHAR(10) NOT NULL,
  name VARCHAR(100),
  symbol VARCHAR(10),
  is_base_currency BOOLEAN DEFAULT FALSE,
  decimal_places INTEGER DEFAULT 2,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_by VARCHAR(50),
  PRIMARY KEY (company_id, id),
  FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS currency_exchange_rates (
  id BIGSERIAL PRIMARY KEY,
  company_id VARCHAR(20) NOT NULL,
  currency_id VARCHAR(50) NOT NULL,
  rate_date DATE,
  rate NUMERIC(18,6),
  to_currency VARCHAR(10),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (company_id, currency_id) REFERENCES currencies(company_id, id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_currencies_company ON currencies(company_id);
CREATE INDEX IF NOT EXISTS idx_currency_rates_company_currency ON currency_exchange_rates(company_id, currency_id);
