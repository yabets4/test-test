CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS shift_patterns (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    recurrence_rule TEXT,   -- e.g., 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR'
    shift_type VARCHAR(64) DEFAULT 'regular' CHECK(shift_type IN ('regular', 'night', 'holiday', 'weekend')),
    effective_from DATE NOT NULL,
    effective_to DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE FUNCTION enforce_shift_history_immutability()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF OLD.effective_from < CURRENT_DATE THEN
      -- Only allow updating effective_to if it was null or in the future
      IF NEW.start_time != OLD.start_time OR NEW.end_time != OLD.end_time OR NEW.shift_type != OLD.shift_type THEN
          RAISE EXCEPTION 'Past shift patterns are immutable. Only effective_to can be closed out. Insert a new pattern instead.';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_shift_pattern_immutable ON shift_patterns;
CREATE TRIGGER trigger_shift_pattern_immutable
BEFORE UPDATE ON shift_patterns
FOR EACH ROW
EXECUTE FUNCTION enforce_shift_history_immutability();

CREATE TABLE IF NOT EXISTS employee_shift_assignments (
    id SERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    employee_id VARCHAR(20) NOT NULL,
    shift_pattern_id INT NOT NULL REFERENCES shift_patterns(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE,
    FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE,
    -- Prevent an employee from having overlapping shift assignments
    EXCLUDE USING GIST (
        company_id WITH =,
        employee_id WITH =,
        daterange(start_date, COALESCE(end_date, 'infinity'), '[]') WITH &&
    )
);
