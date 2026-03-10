-- Sales Brain / AI CRM Tables

-- 1. The master action queue (Revenue Action Engine)
CREATE TABLE IF NOT EXISTS revenue_actions (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    assigned_to VARCHAR(100), -- employee_id
    action_type VARCHAR(50) NOT NULL, -- CALL_NOW, FOLLOW_UP_OVERDUE, etc.
    entity_type VARCHAR(50) NOT NULL, -- Lead, Opportunity, Quote, Customer, Order
    entity_id VARCHAR(50) NOT NULL,
    entity_name VARCHAR(255),
    
    headline TEXT NOT NULL,
    reason TEXT NOT NULL,
    instruction TEXT NOT NULL,
    
    deal_value DECIMAL(15, 2) DEFAULT 0,
    close_probability DECIMAL(5, 2) DEFAULT 0,
    urgency_level VARCHAR(20) DEFAULT 'normal', -- critical, high, normal, low
    erv_score DECIMAL(15, 2) DEFAULT 0,
    
    alternatives JSONB DEFAULT '[]'::jsonb,
    
    status VARCHAR(20) DEFAULT 'pending', -- pending, snoozed, completed, dismissed, expired
    snoozed_until TIMESTAMP,
    completed_at TIMESTAMP,
    dismissed_at TIMESTAMP,
    dismissed_reason TEXT,
    
    ai_model VARCHAR(100),
    ai_generated_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 2. Action outcome logs (Audit & ML Training)
CREATE TABLE IF NOT EXISTS revenue_action_outcomes (
    id BIGSERIAL PRIMARY KEY,
    action_id BIGINT NOT NULL REFERENCES revenue_actions(id) ON DELETE CASCADE,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    outcome_type VARCHAR(50), -- converted, follow_up_needed, lost, no_response
    revenue_result DECIMAL(15, 2),
    notes TEXT,
    recorded_by VARCHAR(100),
    recorded_at TIMESTAMP DEFAULT NOW()
);

-- 3. Morning Briefs
CREATE TABLE IF NOT EXISTS morning_briefs (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    employee_id VARCHAR(100) NOT NULL,
    brief_date DATE NOT NULL,
    pipeline_health JSONB NOT NULL,
    overnight_changes JSONB NOT NULL,
    monthly_progress JSONB NOT NULL,
    narrative_text TEXT NOT NULL,
    generated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(company_id, employee_id, brief_date)
);

-- 4. Profit strategies for Quotes/Deals
CREATE TABLE IF NOT EXISTS quote_profit_strategies (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    quote_id VARCHAR(20),
    opportunity_id VARCHAR(20),
    strategy_type VARCHAR(50) NOT NULL, -- MAXIMIZE_MARGIN, ACCELERATE_CLOSE, etc.
    reasoning TEXT NOT NULL,
    suggested_total DECIMAL(15, 2),
    suggested_margin DECIMAL(5, 2),
    estimated_profit DECIMAL(15, 2),
    close_probability DECIMAL(5, 2),
    alternatives JSONB DEFAULT '[]'::jsonb,
    suggested_items JSONB DEFAULT '[]'::jsonb,
    accepted BOOLEAN DEFAULT FALSE,
    strategy_chosen VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_revenue_actions_queue ON revenue_actions(company_id, assigned_to, status, erv_score DESC) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_revenue_actions_lookup ON revenue_actions(company_id, entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_morning_brief_date ON morning_briefs(company_id, employee_id, brief_date);
