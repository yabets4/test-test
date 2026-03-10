-- Compensation and Payroll tables

CREATE TABLE IF NOT EXISTS compensation_settings (
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    employee_id VARCHAR(50) NOT NULL,
    base_salary NUMERIC(14,2) DEFAULT 0,
    pay_frequency VARCHAR(50),
    bank_name VARCHAR(100),
    bank_account VARCHAR(100),
    payroll_data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (company_id, employee_id),
    FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payroll_runs (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    pay_period VARCHAR(20), -- e.g. "2024-04"
    gross_pay NUMERIC(14,2) DEFAULT 0,
    total_tax NUMERIC(14,2) DEFAULT 0,
    net_pay NUMERIC(14,2) DEFAULT 0,
    status VARCHAR(50) DEFAULT 'Posted',
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payslips (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    payroll_run_id INT REFERENCES payroll_runs(id) ON DELETE CASCADE,
    employee_id VARCHAR(50) NOT NULL,
    gross_pay NUMERIC(14,2) DEFAULT 0,
    taxes NUMERIC(14,2) DEFAULT 0,
    net_pay NUMERIC(14,2) DEFAULT 0,
    data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_payroll_runs_company ON payroll_runs(company_id);
CREATE INDEX IF NOT EXISTS idx_payslips_company_emp ON payslips(company_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_payslips_run ON payslips(payroll_run_id);
