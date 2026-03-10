import pool from '../../../loaders/db.loader.js';

export const ReconciliationModel = {
  async init() {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS bank_transactions (
        id SERIAL PRIMARY KEY,
        company_id VARCHAR(20) NOT NULL,
        transaction_id VARCHAR(50) UNIQUE,
        description TEXT,
        amount DECIMAL(15, 2),
        type VARCHAR(10), -- 'debit' or 'credit'
        date DATE,
        status VARCHAR(20) DEFAULT 'unmatched', -- 'unmatched', 'matched'
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS reconciliation_matches (
        id SERIAL PRIMARY KEY,
        company_id VARCHAR(20) NOT NULL,
        bank_transaction_id INTEGER REFERENCES bank_transactions(id),
        journal_line_id BIGINT,
        matched_at TIMESTAMP DEFAULT NOW()
      );
    `);
  },

  async getInternalTransactions(companyId) {
    // Fetch posted journal lines relevant for reconciliation
    const res = await pool.query(`
      SELECT 
        jl.id::text as id, 
        je.journal_date as date, 
        jl.description, 
        CASE WHEN jl.debit > 0 THEN jl.debit ELSE jl.credit END as amount,
        CASE WHEN jl.debit > 0 THEN 'debit' ELSE 'credit' END as type,
        CASE WHEN rm.id IS NOT NULL THEN 'matched' ELSE 'unmatched' END as status
      FROM journal_lines jl
      JOIN journal_entries je ON jl.journal_id = je.journal_id
      LEFT JOIN reconciliation_matches rm ON jl.id = rm.journal_line_id
      WHERE je.company_id = $1 AND je.status = 'Posted'
      ORDER BY je.journal_date DESC
      LIMIT 100
    `, [companyId]);
    return res.rows;
  },

  async getBankTransactions(companyId) {
    const res = await pool.query(`
      SELECT 
        id::text, 
        date, 
        description, 
        amount, 
        type, 
        status 
      FROM bank_transactions 
      WHERE company_id = $1 
      ORDER BY date DESC
    `, [companyId]);
    return res.rows;
  },

  async createBankTransaction(companyId, data) {
    const res = await pool.query(`
      INSERT INTO bank_transactions (company_id, transaction_id, description, amount, type, date, status)
      VALUES ($1, $2, $3, $4, $5, $6, 'unmatched')
      RETURNING *
    `, [companyId, `TXN-${Date.now()}`, data.description, data.amount, data.type, data.date]);
    return res.rows[0];
  },

  async match(companyId, internalId, bankId) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // Update Bank Transaction Status
      await client.query(`UPDATE bank_transactions SET status = 'matched' WHERE id = $1 AND company_id = $2`, [bankId, companyId]);

      // Create link in reconciliation_matches
      await client.query(`
              INSERT INTO reconciliation_matches (company_id, bank_transaction_id, journal_line_id, matched_at)
              VALUES ($1, $2, $3, NOW())
            `, [companyId, bankId, internalId]);

      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }
};
