-- Migration: 20260301_raw_material_trigger_cleanup.sql
-- Goal: Remove legacy stock triggers that depend on the non-existent 'current_stock' column.

-- 1. Drop the legacy trigger
DROP TRIGGER IF EXISTS stock_update_trigger ON raw_material_movements;
DROP TRIGGER IF EXISTS trg_raw_material_stock_sync ON raw_material_movements;

-- 2. Drop the legacy function
DROP FUNCTION IF EXISTS update_raw_material_stock();

-- 3. Ensure the NEW batch-based sync trigger exists (from batch architecture migration)
-- This matches the function defined in 20260301_raw_material_batch_architecture.sql
CREATE OR REPLACE FUNCTION update_raw_material_batch_stock()
RETURNS TRIGGER AS $$
DECLARE
    batch_record RECORD;
    new_qty NUMERIC(14,4);
BEGIN
    -- Skip if no batch_id (legacy or non-batch movements)
    IF NEW.batch_id IS NULL THEN
        RETURN NEW;
    END IF;

    -- Get batch
    SELECT * INTO batch_record 
    FROM raw_material_batches 
    WHERE company_id = NEW.company_id AND batch_id = NEW.batch_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Batch % not found', NEW.batch_id;
    END IF;

    -- Handle Outbound / Decrease
    IF NEW.movement_type = 'Outbound' 
       OR (NEW.movement_type = 'Adjustment' AND NEW.adjustment_type = 'Decrease') THEN

        -- Defense in depth: block quarantined/recalled
        IF batch_record.status IN ('quarantine', 'recalled') THEN
            RAISE EXCEPTION 'Cannot consume from batch % — status is %', NEW.batch_id, batch_record.status;
        END IF;

        new_qty := batch_record.quantity_available - NEW.quantity;
        IF new_qty < 0 THEN
            RAISE EXCEPTION 'Insufficient stock in batch %: only % available', NEW.batch_id, batch_record.quantity_available;
        END IF;

        UPDATE raw_material_batches
        SET quantity_available = new_qty,
            status = CASE WHEN new_qty = 0 THEN 'depleted' ELSE status END
        WHERE company_id = NEW.company_id AND batch_id = NEW.batch_id;

    -- Handle Inbound
    ELSIF NEW.movement_type = 'Inbound' THEN
        UPDATE raw_material_batches
        SET quantity_available = quantity_available + NEW.quantity
        WHERE company_id = NEW.company_id AND batch_id = NEW.batch_id;

    -- Handle Adjustment Increase
    ELSIF NEW.movement_type = 'Adjustment' AND NEW.adjustment_type = 'Increase' THEN
        UPDATE raw_material_batches
        SET quantity_available = quantity_available + NEW.quantity,
            status = 'active'
        WHERE company_id = NEW.company_id AND batch_id = NEW.batch_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. Re-attach the batch sync trigger if not present
DROP TRIGGER IF EXISTS trg_raw_material_batch_sync ON raw_material_movements;
CREATE TRIGGER trg_raw_material_batch_sync
AFTER INSERT ON raw_material_movements
FOR EACH ROW EXECUTE FUNCTION update_raw_material_batch_stock();
