-- ============================================================
-- Migration: Add atomic counters for Category and UOM IDs
-- Replace SELECT MAX(...)+1 race condition with company counters
-- Also adds UNIQUE constraints as DB-level safety net
-- ============================================================

-- 1. Add counter columns to companies table
ALTER TABLE companies
    ADD COLUMN IF NOT EXISTS next_category_number INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS next_uom_number INTEGER NOT NULL DEFAULT 0;

-- 2. Seed current max values so existing records are not re-used
-- Categories: parse the numeric part of existing cat-NNN IDs
UPDATE companies c
SET next_category_number = COALESCE((
    SELECT MAX(
        CAST(SPLIT_PART(category_id, '-', 2) AS INTEGER)
    )
    FROM categories
    WHERE company_id = c.company_id
      AND category_id ~ '^cat-[0-9]+$'
), 0)
WHERE EXISTS (SELECT 1 FROM categories WHERE company_id = c.company_id);

-- UOMs: parse the numeric part of existing uom-NNN IDs
UPDATE companies c
SET next_uom_number = COALESCE((
    SELECT MAX(
        CAST(SPLIT_PART(uom_id, '-', 2) AS INTEGER)
    )
    FROM units_of_measure
    WHERE company_id = c.company_id
      AND uom_id ~ '^uom-[0-9]+$'
), 0)
WHERE EXISTS (SELECT 1 FROM units_of_measure WHERE company_id = c.company_id);

-- 3. Add UNIQUE constraints as a DB-level safety net
-- (app layer should prevent duplicates, but DB must be the last line of defense)
ALTER TABLE categories
    DROP CONSTRAINT IF EXISTS uq_categories_company_id,
    ADD CONSTRAINT uq_categories_company_id UNIQUE (company_id, category_id);

ALTER TABLE units_of_measure
    DROP CONSTRAINT IF EXISTS uq_uom_company_id,
    ADD CONSTRAINT uq_uom_company_id UNIQUE (company_id, uom_id);
