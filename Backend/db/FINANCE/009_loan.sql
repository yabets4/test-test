-- Loans and Liabilities

CREATE TABLE IF NOT EXISTS loans (
    id VARCHAR(50) NOT NULL,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    name VARCHAR(255),
    lender VARCHAR(255),
    original_amount NUMERIC(14,2) DEFAULT 0,
    outstanding_balance NUMERIC(14,2) DEFAULT 0,
    interest_rate NUMERIC(5,2),
    term_in_months INT,
    start_date DATE,
    next_payment_date DATE,
    status VARCHAR(50) DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, id)
);

CREATE TABLE IF NOT EXISTS liabilities (
    id VARCHAR(50) NOT NULL,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    name VARCHAR(255),
    type VARCHAR(100), -- e.g. "Tax", "Vendor", "Short-term"
    creditor VARCHAR(255),
    amount NUMERIC(14,2) DEFAULT 0,
    due_date DATE,
    status VARCHAR(50) DEFAULT 'Current',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, id)
);

CREATE INDEX IF NOT EXISTS idx_loans_company ON loans(company_id);
CREATE INDEX IF NOT EXISTS idx_liabilities_company ON liabilities(company_id);
