import pool from '../../loaders/db.loader.js';
import fs from 'fs';
import path from 'path';

async function runMigration() {
    const migrationPath = process.argv[2];
    if (!migrationPath) {
        console.error('Please provide a migration file path.');
        process.exit(1);
    }

    const sql = fs.readFileSync(path.resolve(migrationPath), 'utf8');
    try {
        console.log(`Running migration: ${migrationPath}`);
        await pool.query(sql);
        console.log('Migration successful!');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

runMigration();
