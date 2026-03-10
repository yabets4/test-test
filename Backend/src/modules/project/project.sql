-- Consolidated Project Module Schema
-- Integrates Projects, Tasks, and Tool Assignments with CRM references

-- 1. Companies sequence/tracking for projects
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='companies' AND column_name='next_project_number') THEN
        ALTER TABLE companies ADD COLUMN next_project_number INTEGER DEFAULT 1;
    END IF;
END $$;

-- 2. Projects table
CREATE TABLE IF NOT EXISTS projects (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    project_id VARCHAR(32) NOT NULL, -- PRJ-XXX
    name VARCHAR(160) NOT NULL,
    type VARCHAR(64),
    
    -- CRM Integration
    lead_id VARCHAR(20),
    customer_id VARCHAR(20),
    linked_sales_order_id VARCHAR(32),
    
    manager_id VARCHAR(20),
    department VARCHAR(64),
    description TEXT,
    status VARCHAR(32) DEFAULT 'planned',
    
    start_date DATE,
    due_date DATE,
    priority_level VARCHAR(32),
    
    -- Location & Site (Overrides CRM defaults if provided)
    production_location VARCHAR(128),
    site_address TEXT,
    site_latitude DECIMAL(10, 8),
    site_longitude DECIMAL(11, 8),
    
    -- Specific Project Site / Showroom Link
    linked_showroom_or_project_site VARCHAR(128),
    
    -- Design & Technical
    linked_design_file_template_id VARCHAR(64),
    linked_products JSONB, -- Storing as JSONB for flexibility
    bom_id VARCHAR(64),
    bill_of_materials_version VARCHAR(64),
    
    -- Documentation & Skills
    custom_requirements_uploads TEXT,
    role_or_skill_tags TEXT,
    required_tool_types TEXT,
    
    -- Operations
    tool_quantity_reservation_window VARCHAR(128),
    trigger_material_request BOOLEAN DEFAULT FALSE,
    
    -- Financials (Estimated)
    budget NUMERIC(15, 2) DEFAULT 0,
    estimated_labor_cost NUMERIC(15, 2) DEFAULT 0,
    estimated_overhead NUMERIC(15, 2) DEFAULT 0,
    estimated_profit_margin NUMERIC(5, 2),
    payment_received_deposit_status VARCHAR(32),
    
    -- Strategy Reference
    labor_rule_id VARCHAR(32), -- Link to product_costing_rules
    overhead_rule_id VARCHAR(32),
    
    -- Financials (Actuals)
    actual_labor_cost NUMERIC(15, 2) DEFAULT 0,
    actual_overhead_cost NUMERIC(15, 2) DEFAULT 0,
    actual_material_cost NUMERIC(15, 2) DEFAULT 0,
    
    -- Quality Control
    qc_checkpoints TEXT,
    qc_responsible_employee_id VARCHAR(20),
    
    -- Notes & Risk
    known_risks_warnings TEXT,
    notes_instructions TEXT,
    customer_comments TEXT,
    
    -- Compliance/Approval
    design_approval_needed BOOLEAN DEFAULT FALSE,
    approval_chain TEXT,
    
    -- Meta
    progress INTEGER DEFAULT 0, -- 0-100
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(company_id, project_id),
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, lead_id) REFERENCES leads(company_id, lead_id) ON DELETE SET NULL,
    FOREIGN KEY (company_id, customer_id) REFERENCES customers(company_id, customer_id) ON DELETE SET NULL,
    FOREIGN KEY (company_id, linked_sales_order_id) REFERENCES orders(company_id, order_id) ON DELETE SET NULL,
    FOREIGN KEY (company_id, manager_id) REFERENCES users(company_id, user_id) ON DELETE SET NULL,
    FOREIGN KEY (company_id, qc_responsible_employee_id) REFERENCES employees(company_id, employee_id) ON DELETE SET NULL
);

-- 3. Project Tasks table (Replacing project_items and tasks)
CREATE TABLE IF NOT EXISTS project_tasks (
    id BIGSERIAL PRIMARY KEY,
    task_id VARCHAR(32), -- TSK-XXX
    company_id VARCHAR(20) NOT NULL,
    project_id VARCHAR(32) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'Not Started',
    priority VARCHAR(32) DEFAULT 'Medium',
    assignee_id VARCHAR(20), -- references user_id
    
    start_date DATE,
    due_date DATE,
    progress INTEGER DEFAULT 0,
    difficulty_multiplier NUMERIC(5, 2) DEFAULT 1.0,
    completed_at TIMESTAMP,
    
    -- Quality & Rework
    qc_required BOOLEAN DEFAULT FALSE,
    qc_result VARCHAR(32),
    rework_reason TEXT,
    rework_of_task_id VARCHAR(32),
    
    -- Costs & Resources
    labor_hours NUMERIC(10, 2) DEFAULT 0,
    material_costs NUMERIC(15, 2) DEFAULT 0,
    materials_used JSONB, -- Tracking specific materials
    tools_used JSONB, -- Tracking specific tools
    
    -- Gamification/HR
    incentive NUMERIC(15, 2) DEFAULT 0,
    penalty NUMERIC(15, 2) DEFAULT 0,

    -- Weight & Rules
    weight NUMERIC(5, 2), -- 0-100
    is_weight_auto BOOLEAN DEFAULT TRUE,
    linked_bom_rule_id VARCHAR(64), -- For displaying instructions from BOM Rules
    
    -- Dependencies
    dependencies JSONB, -- Array of task IDs
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, project_id) REFERENCES projects(company_id, project_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, assignee_id) REFERENCES users(company_id, user_id) ON DELETE SET NULL
);

-- 4. Project Team Members
CREATE TABLE IF NOT EXISTS project_team_members (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    project_id VARCHAR(32) NOT NULL,
    employee_id VARCHAR(20) NOT NULL,
    role_or_skill_tags TEXT,
    
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, project_id) REFERENCES projects(company_id, project_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE
);

-- 5. Tool Assignments
CREATE TABLE IF NOT EXISTS project_tool_assignments (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    project_id VARCHAR(32) NOT NULL,
    tool_id INT NOT NULL,
    assigned_employee_id VARCHAR(20),
    start_date DATE,
    end_date DATE,
    start_time VARCHAR(16),
    end_time VARCHAR(16),
    status VARCHAR(50) DEFAULT 'Assigned',
    notes TEXT,

    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, project_id) REFERENCES projects(company_id, project_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, assigned_employee_id) REFERENCES employees(company_id, employee_id) ON DELETE SET NULL,
    FOREIGN KEY (tool_id) REFERENCES tools_machinery(id) ON DELETE CASCADE
);

-- 6. Project Files
CREATE TABLE IF NOT EXISTS project_files (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    project_id VARCHAR(32) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT,
    uploaded_at TIMESTAMP DEFAULT NOW(),
    
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, project_id) REFERENCES projects(company_id, project_id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_projects_order ON projects(company_id, linked_sales_order_id);
CREATE INDEX IF NOT EXISTS idx_projects_customer ON projects(company_id, customer_id);
CREATE INDEX IF NOT EXISTS idx_project_tasks_lookup ON project_tasks(company_id, project_id);
CREATE INDEX IF NOT EXISTS idx_project_tools_lookup ON project_tool_assignments(company_id, project_id);
