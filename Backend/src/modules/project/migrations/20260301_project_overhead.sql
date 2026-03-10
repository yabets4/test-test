CREATE TABLE IF NOT EXISTS project_expenses (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    project_id VARCHAR(32) NOT NULL,
    category VARCHAR(64),        -- 'Utilities', 'Rent', 'Equipment Rental', etc.
    amount NUMERIC(15,2) NOT NULL,
    description TEXT,
    expense_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (company_id, project_id) REFERENCES projects(company_id, project_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_project_expenses_company_project ON project_expenses(company_id, project_id);
