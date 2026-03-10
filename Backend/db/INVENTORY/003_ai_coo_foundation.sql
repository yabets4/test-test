-- Migration for AI COO (Zero-Waste Factory)
-- Adds storage for AI-driven recommendations and tracking lead times

-- 1. Supplier Lead Times
ALTER TABLE suppliers
ADD COLUMN IF NOT EXISTS avg_lead_time_days INTEGER DEFAULT 7;

-- 2. AI COO Recommendations Table
CREATE TABLE IF NOT EXISTS ai_coo_recommendations (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL, -- 'Material', 'Maintenance', 'Production', 'Waste'
    priority VARCHAR(20) NOT NULL, -- 'Critical', 'Warning', 'Info'
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    action_type VARCHAR(50), -- 'Reorder', 'Reschedule', 'Maintenance', 'Discount'
    target_entity_id VARCHAR(50), -- ID of the RM, Product, or Machine
    impact_financial NUMERIC(15, 2), -- Estimated money trapped or saved
    is_automated BOOLEAN DEFAULT FALSE,
    is_resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP
);

-- 3. Inventory Stock Alerts History (tracking changes over time)
CREATE TABLE IF NOT EXISTS inventory_stock_alerts (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL,
    entity_type VARCHAR(20) NOT NULL, -- 'RawMaterial', 'FinishedProduct'
    entity_id VARCHAR(50) NOT NULL,
    alert_type VARCHAR(50) NOT NULL, -- 'Understock', 'Overstock', 'SlowMoving'
    reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory_operational_snapshots (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    snapshot_date DATE DEFAULT CURRENT_DATE,
    metrics JSONB NOT NULL, -- { "low_stock": X, "unprocessed_orders": Y, "trapped_capital": Z }
    anomalies TEXT[], -- Array of strings like ["Wood stock critical", "Drill-01 overdue"]
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(company_id, snapshot_date)
);

CREATE INDEX IF NOT EXISTS idx_inventory_snapshots_lookup ON inventory_operational_snapshots(company_id, snapshot_date);


CREATE INDEX IF NOT EXISTS idx_ai_coo_company ON ai_coo_recommendations(company_id, category);
CREATE INDEX IF NOT EXISTS idx_stock_alerts_entity ON inventory_stock_alerts(company_id, entity_id);
