import { migrate } from '../src/utils/migrationRunner.js';
import pool from '../src/loaders/db.loader.js';

async function main() {
  try {
    await migrate();
    console.log('✅ Migrations finished successfully.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
