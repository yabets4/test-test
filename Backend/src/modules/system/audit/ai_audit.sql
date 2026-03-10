-- AI Audit Logs Migration

CREATE TABLE IF NOT EXISTS financial_ai_logs (
  id BIGSERIAL PRIMARY KEY,
  company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
  event_type VARCHAR(100) NOT NULL, -- e.g., 'STRATEGIC_ADVICE', 'RISK_ANALYSIS', 'FINANCIAL_REPORT'
  context_snapshot JSONB NOT NULL,
  recommendation_text TEXT NOT NULL,
  approved_by VARCHAR(50) NULL, -- ID of user who approved/acted on this (if applicable)
  status VARCHAR(20) DEFAULT 'Pending', -- 'Pending', 'Approved', 'Rejected', 'Implemented'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_financial_ai_logs_company ON financial_ai_logs(company_id);
CREATE INDEX IF NOT EXISTS idx_financial_ai_logs_event_type ON financial_ai_logs(event_type);
