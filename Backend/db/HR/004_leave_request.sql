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
CREATE TABLE IF NOT EXISTS employee_leave_balances (
    company_id VARCHAR(20) NOT NULL,
    employee_id VARCHAR(50) NOT NULL,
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
    employee_id VARCHAR(50) NOT NULL,
    leave_policy_id BIGINT NOT NULL REFERENCES leave_policies(id),
    accrual_month VARCHAR(7) NOT NULL, -- YYYY-MM
    days_credited NUMERIC(4,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, employee_id, leave_policy_id, accrual_month)
);

CREATE TABLE IF NOT EXISTS leave_adjustment_logs (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    employee_id VARCHAR(50) NOT NULL,
    leave_policy_id BIGINT NOT NULL REFERENCES leave_policies(id),
    adjustment_type VARCHAR(20) NOT NULL CHECK (adjustment_type IN ('carryover', 'expiry', 'manual', 'correction')),
    days_delta NUMERIC(5,2) NOT NULL,
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Leave Requests table
CREATE TABLE IF NOT EXISTS leave_requests (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    employee_id VARCHAR(50) NOT NULL,
    leave_type VARCHAR(100) NOT NULL, -- Keep for legacy/lookup
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    number_of_days NUMERIC(5,2),
    reason TEXT,
    approver_comments TEXT,
    status VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending','Approved','Rejected')),
    leave_policy_id BIGINT REFERENCES leave_policies(id),
    snapshot_days_per_year NUMERIC(4,1),
    snapshot_is_paid BOOLEAN,
    approved_by_manager_at TIMESTAMPTZ,
    approved_by_hr_at TIMESTAMPTZ,
    approved_by_director_at TIMESTAMPTZ,
    created_by VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id, employee_id)
        REFERENCES employees(company_id, employee_id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_leave_requests_company ON leave_requests(company_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_employee ON leave_requests(employee_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON leave_requests(status);
