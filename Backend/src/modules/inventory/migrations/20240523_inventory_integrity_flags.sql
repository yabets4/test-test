-- Migration to add stock integrity flags to inventory
-- Adds columns to track overstock, slow-moving, and low-stock items

-- 1. Raw Materials
ALTER TABLE raw_materials
ADD COLUMN IF NOT EXISTS stock_integrity_status VARCHAR(50) DEFAULT 'Balanced',
ADD COLUMN IF NOT EXISTS last_consumption_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS inventory_notes TEXT;

-- 2. Finished Products
ALTER TABLE finished_products
ADD COLUMN IF NOT EXISTS stock_integrity_status VARCHAR(50) DEFAULT 'Balanced',
ADD COLUMN IF NOT EXISTS last_consumption_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS inventory_notes TEXT;

-- Index for status filtering
CREATE INDEX IF NOT EXISTS idx_raw_materials_integrity ON raw_materials(company_id, stock_integrity_status);
CREATE INDEX IF NOT EXISTS idx_finished_products_integrity ON finished_products(company_id, stock_integrity_status);
