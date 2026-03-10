-- Migration: Add total_amount to quotes table
-- Date: 2026-01-23

-- Add total_amount column to quotes table if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'quotes' AND column_name = 'total_amount'
    ) THEN
        ALTER TABLE quotes ADD COLUMN IF NOT EXISTS total_amount DECIMAL(15,2) DEFAULT 0;
        RAISE NOTICE 'Added total_amount column to quotes table';
    ELSE
        RAISE NOTICE 'total_amount column already exists in quotes table';
    END IF;
END $$;

-- Update existing quotes to calculate total_amount from items
UPDATE quotes q
SET total_amount = (
    SELECT COALESCE(SUM(qi.quantity * qi.unit_price), 0)
    FROM quote_items qi
    WHERE qi.company_id = q.company_id AND qi.quote_id = q.quote_id
)
WHERE total_amount = 0 OR total_amount IS NULL;