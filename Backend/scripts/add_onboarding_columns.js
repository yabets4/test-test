import pool from '../src/loaders/db.loader.js';

const runMigration = async () => {
    try {
        console.log("Altering companies table to add onboarding state columns...");

        await pool.query(`
            ALTER TABLE companies 
            ADD COLUMN IF NOT EXISTS onboarding_status VARCHAR(50) DEFAULT 'initiated',
            ADD COLUMN IF NOT EXISTS current_step INT DEFAULT 1,
            ADD COLUMN IF NOT EXISTS onboarding_data JSONB DEFAULT '{}'::jsonb;
        `);

        console.log("Successfully added onboarding_status, current_step, and onboarding_data to companies.");
        process.exit(0);
    } catch (error) {
        console.error("Migration failed:", error);
        process.exit(1);
    }
};

runMigration();
