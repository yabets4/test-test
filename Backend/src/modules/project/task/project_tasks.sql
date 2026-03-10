-- Table for project tasks, linked to projects via (company_id, project_id)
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
    
    -- Dependencies
    dependencies JSONB, -- Array of task IDs
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, project_id) REFERENCES projects(company_id, project_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, assignee_id) REFERENCES users(company_id, user_id) ON DELETE SET NULL
);

-- Optional index to speed up project task lookups
CREATE INDEX IF NOT EXISTS idx_project_tasks_company_project ON project_tasks(company_id, project_id);
