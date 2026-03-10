import pool from '../../../loaders/db.loader.js';

export default class CompanyModel {
  constructor() { }

  async getCompanyByName(company_name) {
    const res = await pool.query(
      `SELECT * FROM company_profiles WHERE company_name = $1`,
      [company_name]
    );
    return res.rows[0];
  }

  async listBackups() {
    try {
      const res = await pool.query(`SELECT * FROM system_backups ORDER BY timestamp DESC`);
      return res.rows;
    } catch (e) {
      // If table doesn't exist, return empty array instead of crashing
      console.warn('system_backups table might not exist yet');
      return [];
    }
  }

  async getBackupById(id) {
    const res = await pool.query(`SELECT * FROM system_backups WHERE id = $1`, [id]);
    return res.rows[0];
  }

  async recordBackup(status, fileSize, filename) {
    const res = await pool.query(
      `INSERT INTO system_backups (status, file_size, filename) VALUES ($1, $2, $3) RETURNING *`,
      [status, fileSize, filename]
    );
    return res.rows[0];
  }

  async getTenantData(company_id) {
    const data = {};

    // 1. Discover all tables that have a 'company_id' column
    const tableDiscovery = await pool.query(`
      SELECT table_name 
      FROM information_schema.columns 
      WHERE column_name = 'company_id' 
      AND table_schema = 'public'
      AND table_name NOT IN ('companies', 'login_sessions', 'admin_login_sessions', 'system_backups')
      GROUP BY table_name;
    `);

    const tables = tableDiscovery.rows.map(row => row.table_name);

    // 2. Fetch data from each discovered table
    for (const tableName of tables) {
      try {
        const result = await pool.query(
          `SELECT * FROM "${tableName}" WHERE company_id = $1`,
          [company_id]
        );

        // Only include in export if there is actual data
        if (result.rows.length > 0) {
          data[tableName] = result.rows;
        }
      } catch (err) {
        console.error(`Error fetching data for table ${tableName}:`, err.message);
        // Continue to next table even if one fails
      }
    }

    return data;
  }
}
