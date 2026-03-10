-- Migration: 20260301_raw_material_uuid_id_fix.sql
-- Goal: Ensure columns exist and increase lengths for UUIDs.

DO $$ 
BEGIN 
    -- 1. Ensure batch_id exists in raw_material_movements before altering it
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'raw_material_movements' AND column_name = 'batch_id') THEN
        ALTER TABLE raw_material_movements ADD COLUMN batch_id VARCHAR(50);
    ELSE
        ALTER TABLE raw_material_movements ALTER COLUMN batch_id TYPE VARCHAR(50);
    END IF;

    -- 2. Alter other column types
    ALTER TABLE raw_materials ALTER COLUMN raw_material_id TYPE VARCHAR(50);
    ALTER TABLE raw_materials_profile ALTER COLUMN raw_material_id TYPE VARCHAR(50);
    
    -- raw_material_variants
    ALTER TABLE raw_material_variants ALTER COLUMN raw_material_id TYPE VARCHAR(50);
    ALTER TABLE raw_material_variants ALTER COLUMN variant_id TYPE VARCHAR(50);
    
    -- raw_material_batches
    ALTER TABLE raw_material_batches ALTER COLUMN raw_material_id TYPE VARCHAR(50);
    ALTER TABLE raw_material_batches ALTER COLUMN batch_id TYPE VARCHAR(50);
    ALTER TABLE raw_material_batches ALTER COLUMN variant_id TYPE VARCHAR(50);
    
    -- raw_material_movements
    ALTER TABLE raw_material_movements ALTER COLUMN raw_material_id TYPE VARCHAR(50);

    -- 3. Check for quote_items
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'quote_items' AND column_name = 'product_id') THEN
        ALTER TABLE quote_items ALTER COLUMN product_id TYPE VARCHAR(50);
    END IF;
END $$;
