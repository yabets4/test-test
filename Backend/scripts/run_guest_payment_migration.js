import pool from '../src/loaders/db.loader.js';

const runMigration = async () => {
    try {
        console.log("Altering payments table...");
        await pool.query('ALTER TABLE payments ALTER COLUMN company_id DROP NOT NULL;');
        console.log("Successfully dropped NOT NULL constraint on company_id.");
        process.exit(0);
    } catch (error) {
        console.error("Migration failed:", error);
        process.exit(1);
    }
};

runMigration();
