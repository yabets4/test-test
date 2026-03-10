-- Departments and Jobs tables
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS departments (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    department_id VARCHAR(32) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    cost_center_id INT, -- Refers to finance module
    budget_limit NUMERIC(15,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (company_id, department_id),
    UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS jobs (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    department_id VARCHAR(32) NOT NULL,
    job_id VARCHAR(32) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    salary_from NUMERIC(12,2),
    salary_to NUMERIC(12,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (company_id, department_id, job_id),
    FOREIGN KEY (company_id, department_id) REFERENCES departments(company_id, department_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS job_levels (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    department_id VARCHAR(32) NOT NULL,
    job_id VARCHAR(32) NOT NULL,
    level_id VARCHAR(32) NOT NULL,
    level_name VARCHAR(255) NOT NULL,
    level_order INTEGER NOT NULL,
    promotion_condition TEXT,
    min_salary NUMERIC(12,2),
    max_salary NUMERIC(12,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (company_id, department_id, job_id, level_id),
    UNIQUE (company_id, department_id, job_id, level_order),
    FOREIGN KEY (company_id, department_id, job_id) REFERENCES jobs(company_id, department_id, job_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS org_structure (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    job_level_id VARCHAR(32) NOT NULL,
    reports_to_job_level_id VARCHAR(32) NOT NULL,
    effective_from DATE NOT NULL,
    effective_to DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE,
    -- Prevent overlapping history: EXCLUDE USING GIST over job_level_id and daterange
    EXCLUDE USING GIST (
        company_id WITH =,
        job_level_id WITH =,
        daterange(effective_from, COALESCE(effective_to, 'infinity'), '[]') WITH &&
    )
);

-- Recursive CTE validation to prevent circular references before insert
CREATE OR REPLACE FUNCTION validate_org_structure_circular()
RETURNS trigger AS $$
DECLARE
    cycle_detected BOOLEAN;
BEGIN
    WITH RECURSIVE org_tree AS (
        -- Base case: the new manager being inserted (reports_to)
        SELECT reports_to_job_level_id as node_id
        FROM (SELECT NEW.reports_to_job_level_id) as n
        UNION ALL
        -- Recursive step: find who that manager reports to
        SELECT os.reports_to_job_level_id
        FROM org_structure os
        INNER JOIN org_tree ot ON os.job_level_id = ot.node_id
        WHERE os.company_id = NEW.company_id
          AND (os.effective_to IS NULL OR os.effective_to >= CURRENT_DATE) -- check active hierarchy
    )
    SELECT EXISTS(
        SELECT 1 FROM org_tree WHERE node_id = NEW.job_level_id
    ) INTO cycle_detected;

    IF cycle_detected THEN
        RAISE EXCEPTION 'Circular reporting reference detected. Job level cannot report to its own descendant.';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_validate_org_structure ON org_structure;
CREATE TRIGGER trigger_validate_org_structure
BEFORE INSERT OR UPDATE ON org_structure
FOR EACH ROW
EXECUTE FUNCTION validate_org_structure_circular();
