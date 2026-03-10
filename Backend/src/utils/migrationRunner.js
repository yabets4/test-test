import fs from 'fs/promises';
import path from 'path';
import pool from '../loaders/db.loader.js';

/**
 * Robust Database Migration Runner
 * 
 * Features:
 * - Tracks executed migrations in a `migrations_meta` table.
 * - Supports sequential .sql files.
 * - Transactional execution (rollback on failure per file).
 */

async function ensureMigrationTable() {
    await pool.query(`
    CREATE TABLE IF NOT EXISTS migrations_meta (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) UNIQUE NOT NULL,
      executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

export async function migrate() {
    await ensureMigrationTable();

    const migrationsDir = path.join(process.cwd(), 'migrations');
    const files = await fs.readdir(migrationsDir);

    // Sort files numerically if they follow 001_..., 002_... pattern
    const sqlFiles = files
        .filter(f => f.endsWith('.sql'))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

    console.log(`🚀 Starting database migrations. Found ${sqlFiles.length} potential files.`);

    for (const file of sqlFiles) {
        const { rows } = await pool.query('SELECT 1 FROM migrations_meta WHERE name = $1', [file]);

        if (rows.length > 0) {
            // console.log(`⏩ Skipping ${file} (already executed)`);
            continue;
        }

        console.log(`🛠️ Executing migration: ${file}...`);
        const filePath = path.join(migrationsDir, file);
        const sql = await fs.readFile(filePath, 'utf8');

        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            // Execute the SQL content. Note: Multiple statements in one query call 
            // work in pg if they are separated by semicolons.
            await client.query(sql);
            await client.query('INSERT INTO migrations_meta (name) VALUES ($1)', [file]);
            await client.query('COMMIT');
            console.log(`✅ Success: ${file}`);
        } catch (err) {
            await client.query('ROLLBACK');
            console.error(`❌ Failed: ${file}`);
            console.error(err);
            throw err; // Stop the migration process on error
        } finally {
            client.release();
        }
    }

    console.log('🏁 All migrations completed.');
}

/**
 * Reset function (handle with care)
 * Wipes the migrations_meta table. Does NOT drop actual schema tables.
 */
export async function reset() {
    console.warn('⚠️ Resetting migration metadata table...');
    await pool.query('DROP TABLE IF EXISTS migrations_meta');
    console.log('✅ Metadata wiped. You can now re-run migrations.');
}
