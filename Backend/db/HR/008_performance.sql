CREATE TABLE IF NOT EXISTS performance_reviews (
  id SERIAL PRIMARY KEY,
  company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
  review_id VARCHAR(50) NOT NULL,
  employee_id VARCHAR(50) NOT NULL,
  employee_name VARCHAR(255),
  reviewer_id VARCHAR(50),
  reviewer_name VARCHAR(255),
  review_date DATE,
  period_start DATE,
  period_end DATE,
  ratings JSONB,
  goals JSONB,
  development_plan TEXT,
  overall_rating NUMERIC,
  overall_comments TEXT,
  attachments JSONB,
  summary TEXT,
  details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(company_id, review_id),
  FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS performance_feedback (
  id SERIAL PRIMARY KEY,
  company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
  feedback_id VARCHAR(50) NOT NULL,
  from_employee_id VARCHAR(50),
  to_employee_id VARCHAR(50),
  date DATE,
  type TEXT,
  content TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(company_id, feedback_id),
  FOREIGN KEY (company_id, from_employee_id) REFERENCES employees(company_id, employee_id) ON DELETE SET NULL,
  FOREIGN KEY (company_id, to_employee_id) REFERENCES employees(company_id, employee_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS performance_review_metrics (
  id SERIAL PRIMARY KEY,
  company_id VARCHAR(20) NOT NULL,
  review_id VARCHAR(50) NOT NULL,
  metric_key VARCHAR(64) NOT NULL,
  score NUMERIC(5,2) NOT NULL,
  comments TEXT,
  FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE,
  FOREIGN KEY (company_id, review_id) REFERENCES performance_reviews(company_id, review_id) ON DELETE CASCADE
);

CREATE TYPE promotion_status_enum AS ENUM('pending', 'approved', 'rejected');

CREATE TABLE IF NOT EXISTS promotion_recommendations (
  id SERIAL PRIMARY KEY,
  company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
  employee_id VARCHAR(50) NOT NULL,
  suggested_job_level_id VARCHAR(50) NOT NULL,
  based_on_review_id VARCHAR(50),
  status promotion_status_enum DEFAULT 'pending',
  promotion_condition_snapshot TEXT NOT NULL,
  tenure_requirement_snapshot TEXT,
  rejection_reason TEXT,
  rejected_by VARCHAR(50),
  rejected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id, employee_id) REFERENCES employees(company_id, employee_id) ON DELETE CASCADE,
  FOREIGN KEY (company_id, based_on_review_id) REFERENCES performance_reviews(company_id, review_id) ON DELETE SET NULL
);

CREATE OR REPLACE FUNCTION check_promotion_rejection()
RETURNS trigger AS $$
BEGIN
  IF NEW.status = 'rejected' AND (NEW.rejection_reason IS NULL OR NEW.rejected_by IS NULL) THEN
    RAISE EXCEPTION 'A human rejection_reason and rejected_by must be logged when dismissing an AI promotion recommendation to maintain legal defensibility.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_enforce_promotion_rejection ON promotion_recommendations;
CREATE TRIGGER trigger_enforce_promotion_rejection
BEFORE UPDATE ON promotion_recommendations
FOR EACH ROW
EXECUTE FUNCTION check_promotion_rejection();
