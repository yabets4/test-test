-- Drop foreign key constraints
ALTER TABLE raw_materials DROP CONSTRAINT IF EXISTS raw_materials_company_id_category_id_fkey;
ALTER TABLE raw_materials DROP CONSTRAINT IF EXISTS raw_materials_company_id_uom_id_fkey;

-- Modify core tables
ALTER TABLE categories ALTER COLUMN category_id TYPE VARCHAR(50);
ALTER TABLE units_of_measure ALTER COLUMN uom_id TYPE VARCHAR(50);

-- Modify referencing tables
ALTER TABLE raw_materials ALTER COLUMN category_id TYPE VARCHAR(50);
ALTER TABLE raw_materials ALTER COLUMN uom_id TYPE VARCHAR(50);

-- Re-add foreign key constraints
ALTER TABLE raw_materials ADD CONSTRAINT raw_materials_company_id_category_id_fkey FOREIGN KEY (company_id, category_id) REFERENCES categories(company_id, category_id) ON DELETE SET NULL;
ALTER TABLE raw_materials ADD CONSTRAINT raw_materials_company_id_uom_id_fkey FOREIGN KEY (company_id, uom_id) REFERENCES units_of_measure(company_id, uom_id) ON DELETE SET NULL;
