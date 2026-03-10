CREATE TYPE repayment_policy_enum AS ENUM (
  'strict_full_only',
  'allow_partial',
  'defer_if_insufficient'
);

CREATE TABLE IF NOT EXISTS employee_loans (
  id SERIAL PRIMARY KEY,
  company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
  employee_id VARCHAR(20) NOT NULL,
  principal_amount NUMERIC(12,2) NOT NULL,
  original_principal NUMERIC(12,2) NOT NULL,
  interest_rate NUMERIC(5,2) DEFAULT 0,
  repayment_method VARCHAR(50) CHECK (repayment_method IN ('fixed_installment', 'percentage_of_salary')),
  installment_amount NUMERIC(12,2) NOT NULL,
  remaining_balance NUMERIC(12,2) NOT NULL,
  repayment_policy repayment_policy_enum DEFAULT 'defer_if_insufficient',
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('pending', 'active', 'closed', 'defaulted')),
  version INT DEFAULT 1,
  start_date DATE NOT NULL,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_employee_loans_company_emp ON employee_loans(company_id, employee_id);

CREATE TABLE IF NOT EXISTS employee_loan_installments (
  id SERIAL PRIMARY KEY,
  loan_id INT NOT NULL REFERENCES employee_loans(id) ON DELETE CASCADE,
  payroll_run_id INT REFERENCES payroll_runs(id) ON DELETE SET NULL,
  installment_amount NUMERIC(12,2) NOT NULL,
  interest_calculation_metadata JSONB,
  status VARCHAR(20) CHECK (status IN ('paid', 'skipped', 'partially_paid')),
  paid_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_employee_loan_installments_loan ON employee_loan_installments(loan_id);
