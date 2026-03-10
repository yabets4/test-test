-- Migration to create security_risk_scores table
CREATE TABLE IF NOT EXISTS security_risk_scores (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) REFERENCES companies(company_id) ON DELETE CASCADE,
    user_id VARCHAR(64),
    risk_score INT DEFAULT 0,
    last_incident_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status VARCHAR(20) DEFAULT 'Safe' CHECK (status IN ('Safe', 'Flagged', 'UnderReview', 'Blocked')),
    metadata JSONB, -- stores details of incident types
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_security_risk_users ON security_risk_scores(user_id, company_id);
CREATE INDEX IF NOT EXISTS idx_security_risk_score ON security_risk_scores(risk_score);