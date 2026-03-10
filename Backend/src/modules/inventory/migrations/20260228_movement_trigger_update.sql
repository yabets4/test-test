-- ============================================================
-- Migration: Upgrade raw material stock trigger to handle UPDATE
-- and enforce stock-negative guard via RAISE EXCEPTION
-- Also adds batch_id to ai_coo_recommendations
-- ============================================================

-- 1. Upgrade the raw material stock trigger function
CREATE OR REPLACE FUNCTION update_raw_material_stock()
RETURNS TRIGGER AS $$
DECLARE
    v_delta DECIMAL(10, 2) := 0;
    v_reverse_delta DECIMAL(10, 2) := 0;
    v_new_stock DECIMAL(10, 2);
BEGIN
    -- -------------------------------------------------------
    -- Calculate the delta for the incoming row (NEW / OLD)
    -- -------------------------------------------------------
    IF TG_OP = 'INSERT' THEN
        -- Forward: apply NEW movement
        IF NEW.movement_type = 'Inbound'
           OR (NEW.movement_type = 'Adjustment' AND NEW.adjustment_type = 'Increase') THEN
            v_delta := NEW.quantity;
        ELSIF NEW.movement_type = 'Outbound'
           OR (NEW.movement_type = 'Adjustment' AND NEW.adjustment_type = 'Decrease') THEN
            v_delta := -NEW.quantity;
        END IF;
        -- Transfer does not change global stock, only location

    ELSIF TG_OP = 'UPDATE' THEN
        -- Reverse OLD movement first
        IF OLD.movement_type = 'Inbound'
           OR (OLD.movement_type = 'Adjustment' AND OLD.adjustment_type = 'Increase') THEN
            v_reverse_delta := -OLD.quantity;  -- undo the old inbound
        ELSIF OLD.movement_type = 'Outbound'
           OR (OLD.movement_type = 'Adjustment' AND OLD.adjustment_type = 'Decrease') THEN
            v_reverse_delta := OLD.quantity;   -- undo the old outbound
        END IF;

        -- Apply NEW movement
        IF NEW.movement_type = 'Inbound'
           OR (NEW.movement_type = 'Adjustment' AND NEW.adjustment_type = 'Increase') THEN
            v_delta := NEW.quantity;
        ELSIF NEW.movement_type = 'Outbound'
           OR (NEW.movement_type = 'Adjustment' AND NEW.adjustment_type = 'Decrease') THEN
            v_delta := -NEW.quantity;
        END IF;

        v_delta := v_delta + v_reverse_delta;

    ELSIF TG_OP = 'DELETE' THEN
        -- Reverse the deleted movement
        IF OLD.movement_type = 'Inbound'
           OR (OLD.movement_type = 'Adjustment' AND OLD.adjustment_type = 'Increase') THEN
            v_delta := -OLD.quantity;
        ELSIF OLD.movement_type = 'Outbound'
           OR (OLD.movement_type = 'Adjustment' AND OLD.adjustment_type = 'Decrease') THEN
            v_delta := OLD.quantity;
        END IF;
    END IF;

    -- -------------------------------------------------------
    -- Guard: check resulting stock before applying
    -- Use RAISE EXCEPTION (not CHECK constraint) so the error
    -- is a clear business-language message, not a DB constraint.
    -- -------------------------------------------------------
    IF v_delta <> 0 THEN
        SELECT current_stock + v_delta
        INTO v_new_stock
        FROM raw_materials
        WHERE company_id = COALESCE(NEW.company_id, OLD.company_id)
          AND raw_material_id = COALESCE(NEW.raw_material_id, OLD.raw_material_id);

        IF v_new_stock < 0 THEN
            RAISE EXCEPTION
                'Insufficient stock for material %. Current stock would become %. Operation aborted.',
                COALESCE(NEW.raw_material_id, OLD.raw_material_id),
                v_new_stock;
        END IF;

        UPDATE raw_materials
        SET current_stock = current_stock + v_delta,
            last_consumption_at = CASE
                WHEN v_delta < 0 THEN NOW()
                ELSE last_consumption_at
            END
        WHERE company_id = COALESCE(NEW.company_id, OLD.company_id)
          AND raw_material_id = COALESCE(NEW.raw_material_id, OLD.raw_material_id);
    END IF;

    RETURN NULL; -- AFTER trigger; result is ignored
END;
$$ LANGUAGE plpgsql;

-- 2. Drop and recreate trigger to also fire on UPDATE
DROP TRIGGER IF EXISTS stock_update_trigger ON raw_material_movements;

CREATE TRIGGER stock_update_trigger
AFTER INSERT OR UPDATE OR DELETE ON raw_material_movements
FOR EACH ROW EXECUTE FUNCTION update_raw_material_stock();

-- 3. Add batch_id to AI COO recommendations for safe swap pattern
ALTER TABLE ai_coo_recommendations
    ADD COLUMN IF NOT EXISTS batch_id VARCHAR(36);

CREATE INDEX IF NOT EXISTS idx_ai_coo_batch ON ai_coo_recommendations(company_id, batch_id);
