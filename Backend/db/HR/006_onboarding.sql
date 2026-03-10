CREATE TYPE employee_lifecycle_state AS ENUM(
  'active',
  'offboarding_in_progress',
  'inactive',
  'terminated'
);

CREATE TABLE IF NOT EXISTS onboarding_templates (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    department_id VARCHAR(50) DEFAULT 'General',
    employee_type VARCHAR(64) DEFAULT 'all', -- 'full_time', 'contractor', 'all'
    type VARCHAR(64) DEFAULT 'onboarding' CHECK(type IN ('onboarding', 'offboarding')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS onboarding_template_tasks (
    id SERIAL PRIMARY KEY,
    template_id INT NOT NULL REFERENCES onboarding_templates(id) ON DELETE CASCADE,
    task_name VARCHAR(255) NOT NULL,
    assigned_department_id VARCHAR(50), -- e.g. IT, HR, Finance
    order_index INT NOT NULL DEFAULT 0,
    due_in_days INT NOT NULL,
    priority_level VARCHAR(20) DEFAULT 'medium' CHECK(priority_level IN ('low', 'medium', 'high', 'critical')),
    requires_blocking BOOLEAN DEFAULT true 
);

CREATE TABLE IF NOT EXISTS onboarding_processes (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    employee_id VARCHAR(50) NOT NULL,
    template_id INT NOT NULL REFERENCES onboarding_templates(id),
    status VARCHAR(64) DEFAULT 'in_progress' CHECK(status IN ('in_progress', 'completed', 'cancelled')),
    start_date DATE DEFAULT CURRENT_DATE,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS onboarding_process_tasks (
    id SERIAL PRIMARY KEY,
    process_id INT NOT NULL REFERENCES onboarding_processes(id) ON DELETE CASCADE,
    task_id INT NOT NULL REFERENCES onboarding_template_tasks(id),
    assigned_department_id VARCHAR(50),
    status VARCHAR(64) DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'completed', 'overdue')),
    due_date DATE,
    completed_at TIMESTAMP,
    requires_blocking BOOLEAN DEFAULT true,
    notes TEXT
);
