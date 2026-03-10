-- Migration: create assigned_tools table
CREATE TABLE IF NOT EXISTS assigned_tools (
  id SERIAL PRIMARY KEY,
  company_id VARCHAR(20) NOT NULL,
  asset_id VARCHAR(20) NOT NULL,
  employee_id VARCHAR(20) NOT NULL,
  assignment_date DATE DEFAULT CURRENT_DATE,
  return_date DATE DEFAULT NULL,
  status VARCHAR(64) DEFAULT 'assigned' CHECK (status IN ('available','assigned','maintenance','disposed')),
  notes TEXT DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE,
  FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE,
  FOREIGN KEY (company_id, asset_id) REFERENCES assets(company_id, asset_id) ON DELETE CASCADE
);

-- Partial index preventing two concurrent open assignments
CREATE UNIQUE INDEX IF NOT EXISTS one_active_assignment_per_asset ON assigned_tools (company_id, asset_id) WHERE return_date IS NULL;
CREATE INDEX IF NOT EXISTS idx_assigned_tools_company ON assigned_tools(company_id);
CREATE INDEX IF NOT EXISTS idx_assigned_tools_employee ON assigned_tools(company_id, employee_id);

-- Audit table for assignments
CREATE TABLE IF NOT EXISTS tool_assignment_logs (
  id SERIAL PRIMARY KEY,
  company_id VARCHAR(20) NOT NULL,
  asset_id VARCHAR(20) NOT NULL,
  employee_id VARCHAR(20) NOT NULL,
  action VARCHAR(64) CHECK (action IN ('assigned','returned','lost','damaged')),
  created_by VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
);

-- Prevent SQL bypass assigning unavailable assets
CREATE OR REPLACE FUNCTION validate_asset_available()
RETURNS trigger AS $$
BEGIN
  IF (SELECT status FROM assets WHERE company_id = NEW.company_id AND asset_id = NEW.asset_id) != 'available' THEN
    RAISE EXCEPTION 'Asset not available for assignment';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS check_asset_before_assign ON assigned_tools;
CREATE TRIGGER check_asset_before_assign
BEFORE INSERT ON assigned_tools
FOR EACH ROW
EXECUTE FUNCTION validate_asset_available();

-- Auto return trigger
CREATE OR REPLACE FUNCTION auto_update_asset_return()
RETURNS trigger AS $$
BEGIN
  IF NEW.return_date IS NOT NULL AND OLD.return_date IS NULL THEN
    UPDATE assets SET status = 'available', assigned_to = NULL WHERE company_id = NEW.company_id AND asset_id = NEW.asset_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_auto_return_asset ON assigned_tools;
CREATE TRIGGER trigger_auto_return_asset
AFTER UPDATE ON assigned_tools
FOR EACH ROW
EXECUTE FUNCTION auto_update_asset_return();
