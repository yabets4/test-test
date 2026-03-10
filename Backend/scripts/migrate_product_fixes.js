import pool from '../src/loaders/db.loader.js';

async function migrate() {
    console.log('Running combined migration (bom_components FK + costing waste_factor)...');
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. BOM Components
        await client.query(`ALTER TABLE bom_components ADD COLUMN IF NOT EXISTS raw_material_id VARCHAR(50);`);
        const constraintCheck = await client.query(`
            SELECT constraint_name 
            FROM information_schema.table_constraints 
            WHERE table_name = 'bom_components' AND constraint_name = 'fk_bom_components_raw_material'
        `);
        if (constraintCheck.rows.length === 0) {
            await client.query(`
                ALTER TABLE bom_components 
                ADD CONSTRAINT fk_bom_components_raw_material 
                FOREIGN KEY (company_id, raw_material_id) 
                REFERENCES raw_materials(company_id, raw_material_id) 
                ON DELETE SET NULL;
            `);
            console.log('Added foreign key constraint fk_bom_components_raw_material.');
        }

        // 2. Costing Rules Waste Factor
        await client.query(`ALTER TABLE product_costing_rules ADD COLUMN IF NOT EXISTS waste_factor NUMERIC(12, 4) DEFAULT 0.05;`);

        await client.query('COMMIT');
        console.log('Migration successful.');
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Migration failed:', err.message);
    } finally {
        client.release();
        process.exit();
    }
}

migrate();
