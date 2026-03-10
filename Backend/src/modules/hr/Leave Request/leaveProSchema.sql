-- Migration: Professional Leave Management System
-- Created: 2026-02-28

-- 1. Leave Policies Table (Company-Level Config)
CREATE TABLE IF NOT EXISTS leave_policies (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id),
    leave_type_key VARCHAR(50) NOT NULL,
    leave_type_name VARCHAR(100) NOT NULL,
    accrual_method VARCHAR(20) NOT NULL CHECK (
        accrual_method IN ('fixed_yearly','monthly_accrual','upfront')
    ),
    days_per_year NUMERIC(4,1),
    days_per_month NUMERIC(4,2),
    max_carryover_days NUMERIC(4,1) DEFAULT 0,
    carryover_expiry_months INT,
    min_advance_notice_days INT DEFAULT 0,
    allow_half_day BOOLEAN DEFAULT TRUE,
    requires_attachment BOOLEAN DEFAULT FALSE,
    is_paid BOOLEAN DEFAULT TRUE,
    gender_restricted VARCHAR(10) DEFAULT 'none' CHECK (gender_restricted IN ('none', 'male', 'female')),
    probation_allowed BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, leave_type_key)
);

-- 2. Redesigned Employee Leave Balances
-- Dropping existing table if it exists to clean up the schema for the new component-based structure
DROP TABLE IF EXISTS employee_leave_balances CASCADE;

CREATE TABLE employee_leave_balances (
    company_id VARCHAR(20) NOT NULL,
    employee_id VARCHAR(20) NOT NULL,
    leave_policy_id BIGINT NOT NULL REFERENCES leave_policies(id),
    accrued_days NUMERIC(5,2) DEFAULT 0,
    used_days NUMERIC(5,2) DEFAULT 0,
    carryover_days NUMERIC(5,2) DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY(company_id, employee_id, leave_policy_id),
    FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE
);

-- 3. Approval Flow Rules
CREATE TABLE IF NOT EXISTS approval_flow_rules (
    id BIGSERIAL PRIMARY KEY,
    leave_policy_id BIGINT NOT NULL REFERENCES leave_policies(id),
    min_days_trigger NUMERIC(4,1) DEFAULT 0,
    requires_manager BOOLEAN DEFAULT TRUE,
    requires_hr BOOLEAN DEFAULT FALSE,
    requires_director BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(leave_policy_id)
);

-- 4. Leave Blackout Dates
CREATE TABLE IF NOT EXISTS leave_blackout_dates (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    department_id BIGINT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Accrual & Adjustment Logs
CREATE TABLE IF NOT EXISTS leave_accrual_logs (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    employee_id VARCHAR(20) NOT NULL,
    leave_policy_id BIGINT NOT NULL REFERENCES leave_policies(id),
    accrual_month VARCHAR(7) NOT NULL, -- YYYY-MM
    days_credited NUMERIC(4,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, employee_id, leave_policy_id, accrual_month)
);

CREATE TABLE IF NOT EXISTS leave_adjustment_logs (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    employee_id VARCHAR(20) NOT NULL,
    leave_policy_id BIGINT NOT NULL REFERENCES leave_policies(id),
    adjustment_type VARCHAR(20) NOT NULL CHECK (adjustment_type IN ('carryover', 'expiry', 'manual', 'correction')),
    days_delta NUMERIC(5,2) NOT NULL,
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Update leave_requests table
-- We will add columns to the existing table
ALTER TABLE leave_requests ADD COLUMN IF NOT EXISTS leave_policy_id BIGINT REFERENCES leave_policies(id);
ALTER TABLE leave_requests ADD COLUMN IF NOT EXISTS snapshot_days_per_year NUMERIC(4,1);
ALTER TABLE leave_requests ADD COLUMN IF NOT EXISTS snapshot_is_paid BOOLEAN;
ALTER TABLE leave_requests ADD COLUMN IF NOT EXISTS approved_by_manager_at TIMESTAMPTZ;
ALTER TABLE leave_requests ADD COLUMN IF NOT EXISTS approved_by_hr_at TIMESTAMPTZ;
ALTER TABLE leave_requests ADD COLUMN IF NOT EXISTS approved_by_director_at TIMESTAMPTZ;
ALTER TABLE leave_requests ALTER COLUMN status SET DEFAULT 'Pending';

-- Optional: ensure number_of_days is numeric if it's not already generated as one (it was INT in previous sql)
-- Since it was GENERATED ALWAYS, we might need to drop and recreacte if we want numeric support.
-- For now, let's keep it and handle it in code if necessary, or manually update it.
