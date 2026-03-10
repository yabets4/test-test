-- Table to store raw material movements
CREATE TABLE raw_material_movements (
    movement_id BIGSERIAL PRIMARY KEY,
    company_id VARCHAR(20) NOT NULL REFERENCES companies(company_id) ON DELETE CASCADE,
    raw_material_id VARCHAR(50) NOT NULL,
    batch_id VARCHAR(50),
    movement_type VARCHAR(20) NOT NULL, -- 'Inbound', 'Outbound', 'Transfer', 'Adjustment'
    quantity NUMERIC(14,4) NOT NULL,
    movement_date DATE NOT NULL,
    -- Inbound specific
    source_document VARCHAR(100), -- e.g., PO number
    supplier VARCHAR(255),
    -- Outbound specific
    destination_document VARCHAR(100), -- e.g., Production Order
    department_or_project VARCHAR(100),
    -- Transfer specific
    from_location VARCHAR(255),
    to_location VARCHAR(255),
    -- Adjustment specific
    adjustment_type VARCHAR(20), -- 'Increase', 'Decrease'
    adjustment_reason VARCHAR(255),
    notes TEXT,
    responsible_person VARCHAR(100),
    movement_unit_cost NUMERIC(14,4),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (company_id, raw_material_id) REFERENCES raw_materials(company_id, raw_material_id)
);

-- This trigger handles batch-level stock sync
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

-- Attach the trigger to the movements table
DROP TRIGGER IF EXISTS trg_raw_material_batch_sync ON raw_material_movements;
CREATE TRIGGER trg_raw_material_batch_sync
AFTER INSERT ON raw_material_movements
FOR EACH ROW EXECUTE FUNCTION update_raw_material_batch_stock();
