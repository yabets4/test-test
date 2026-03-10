-- Migration to support AI COO Context Snapshotting
-- This allows background jobs to save data-heavy context for the AI without using LLM tokens in the background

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
