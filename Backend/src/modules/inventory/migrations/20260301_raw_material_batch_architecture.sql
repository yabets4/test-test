-- Migration: 20260301_raw_material_batch_architecture.sql
-- Goal: Upgrade raw materials to 3-tier batch architecture

-- 1. Create raw_material_variants
CREATE TABLE IF NOT EXISTS raw_material_variants (
    company_id       VARCHAR(20) NOT NULL,
    variant_id       VARCHAR(30) NOT NULL,   -- RMV-001
    raw_material_id  VARCHAR(20) NOT NULL,
    name             VARCHAR(100) NOT NULL,  -- e.g. "18mm", "Grade A"
    thickness        NUMERIC(10,2),
    grade            VARCHAR(50),
    color            VARCHAR(50),
    density          NUMERIC(10,2),
    width            NUMERIC(10,2),
    height           NUMERIC(10,2),
    notes             TEXT,
    created_at       TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (company_id, variant_id),
    FOREIGN KEY (company_id, raw_material_id)
        REFERENCES raw_materials(company_id, raw_material_id) ON DELETE CASCADE
);

-- 2. Create raw_material_batches
CREATE TABLE IF NOT EXISTS raw_material_batches (
    company_id         VARCHAR(20)   NOT NULL,
    batch_id           VARCHAR(30)   NOT NULL,   -- RMB-001
    raw_material_id    VARCHAR(20)   NOT NULL,
    variant_id         VARCHAR(30),              -- optional
    supplier_id        VARCHAR(20),
    location_id        INTEGER       REFERENCES locations(id),
    quantity_received  NUMERIC(14,4) NOT NULL,
    quantity_available NUMERIC(14,4) NOT NULL DEFAULT 0,
    quantity_reserved  NUMERIC(14,4) NOT NULL DEFAULT 0,
    unit_cost          NUMERIC(14,4) NOT NULL,
    received_date      DATE          NOT NULL DEFAULT CURRENT_DATE,
    expiry_date        DATE,
    lot_number         VARCHAR(100),
    purchase_order_ref VARCHAR(100),
    status             VARCHAR(20)   NOT NULL DEFAULT 'active',
    notes              TEXT,
    created_at         TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (company_id, batch_id),
    FOREIGN KEY (company_id, raw_material_id)
        REFERENCES raw_materials(company_id, raw_material_id) ON DELETE CASCADE,
    FOREIGN KEY (company_id, variant_id)
        REFERENCES raw_material_variants(company_id, variant_id) ON DELETE SET NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_batches_fifo
    ON raw_material_batches(company_id, raw_material_id, received_date);

CREATE INDEX IF NOT EXISTS idx_batches_active
    ON raw_material_batches(company_id, status);

CREATE INDEX IF NOT EXISTS idx_batches_active_fifo
    ON raw_material_batches(company_id, raw_material_id, received_date)
    WHERE status = 'active' AND quantity_available > 0;

-- 3. Update raw_material_movements
ALTER TABLE raw_material_movements
    ADD COLUMN IF NOT EXISTS batch_id           VARCHAR(30),
    ADD COLUMN IF NOT EXISTS movement_unit_cost NUMERIC(14,4);

-- 4. Update raw_materials
ALTER TABLE raw_materials
    ADD COLUMN IF NOT EXISTS uom_id            VARCHAR(30),
    ADD COLUMN IF NOT EXISTS reorder_point     NUMERIC(14,4) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS reorder_quantity  NUMERIC(14,4) DEFAULT 0;

-- 5. Data Migration: Seed opening batches from legacy stock
-- This creates a batch for every material that has stock right now.
INSERT INTO raw_material_batches (
    company_id, 
    batch_id, 
    raw_material_id,
    quantity_received, 
    quantity_available, 
    unit_cost,
    received_date, 
    location_id, 
    notes
)
SELECT
    rm.company_id,
    'RMB-OPEN-' || rm.raw_material_id,
    rm.raw_material_id,
    rm.current_stock, 
    rm.current_stock,
    COALESCE(rm.cost_price, 0),
    CURRENT_DATE,
    (SELECT id FROM locations l WHERE l.company_id = rm.company_id AND l.name = rm.location LIMIT 1),
    'Opening balance migrated from legacy model'
FROM raw_materials rm
WHERE rm.current_stock > 0
ON CONFLICT (company_id, batch_id) DO NOTHING;

-- 6. Trigger Upgrade: Handle batch-level stock sync
-- This trigger will now adjust the specific batch row referenced in the movement.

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

DROP TRIGGER IF EXISTS trg_raw_material_batch_sync ON raw_material_movements;
CREATE TRIGGER trg_raw_material_batch_sync
AFTER INSERT ON raw_material_movements
FOR EACH ROW EXECUTE FUNCTION update_raw_material_batch_stock();

-- 7. Cleanup raw_materials (Optional: wait until app code is updated)
-- These columns will eventually be dropped.
-- ALTER TABLE raw_materials DROP COLUMN current_stock;
-- ALTER TABLE raw_materials DROP COLUMN cost_price;
-- ALTER TABLE raw_materials DROP COLUMN location;
-- ... etc
