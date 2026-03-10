-- ============================================================
-- Migration: Inventory Valuation Snapshots
-- Stores periodic snapshots of total inventory value
-- Connects inventory to the Finance module balance sheet
-- ============================================================

CREATE TABLE IF NOT EXISTS inventory_valuation_snapshots (
    id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,

    -- Aggregated values
    raw_material_value   NUMERIC(18, 2) NOT NULL DEFAULT 0,
    finished_goods_value NUMERIC(18, 2) NOT NULL DEFAULT 0,
    total_value          NUMERIC(18, 2) NOT NULL DEFAULT 0,

    -- Breakdown as JSON for drill-down reporting
    -- e.g. [{ raw_material_id, name, quantity, cost_price, line_value }]
    raw_material_breakdown  JSONB,
    finished_goods_breakdown JSONB,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_inv_val_company_date
    ON inventory_valuation_snapshots(company_id, snapshot_date DESC);

-- Only one snapshot per company per day
CREATE UNIQUE INDEX IF NOT EXISTS idx_inv_val_company_snapshot_day
    ON inventory_valuation_snapshots(company_id, snapshot_date);
