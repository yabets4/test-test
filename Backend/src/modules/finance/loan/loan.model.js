import pool from '../../../loaders/db.loader.js';

const LoanModel = {
  async list(companyId, { limit = 50, offset = 0 } = {}) {
    const res = await pool.query(
      `SELECT * FROM loans WHERE company_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
      [companyId, limit, offset]
    );
    return res.rows || [];
  },

  async findById(companyId, id) {
    const res = await pool.query(`SELECT * FROM loans WHERE company_id = $1 AND id = $2 LIMIT 1`, [companyId, id]);
    return res.rows[0] || null;
  },

  async insert(companyId, payload, externalClient = null) {
    const client = externalClient || pool;
    const id = payload.id || `loan-${Date.now()}`;
    const res = await client.query(
      `INSERT INTO loans (id, company_id, name, lender, original_amount, outstanding_balance, interest_rate, term_in_months, start_date, next_payment_date, status, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW(),NOW()) RETURNING *`,
      [id, companyId, payload.name || null, payload.lender || null, payload.originalAmount || 0, payload.outstandingBalance || payload.originalAmount || 0, payload.interestRate || null, payload.termInMonths || null, payload.startDate || null, payload.nextPaymentDate || null, payload.status || 'Active']
    );
    return res.rows[0] || null;
  },

  async updateStatus(companyId, id, status) {
    const res = await pool.query(`UPDATE loans SET status = $3, updated_at = NOW() WHERE company_id = $1 AND id = $2 RETURNING *`, [companyId, id, status]);
    return res.rows[0];
  },

  async listLiabilities(companyId, { limit = 50, offset = 0 } = {}) {
    const res = await pool.query(
      `SELECT * FROM liabilities WHERE company_id = $1 ORDER BY due_date NULLS LAST, created_at DESC LIMIT $2 OFFSET $3`,
      [companyId, limit, offset]
    );
    return res.rows || [];
  },

  async insertLiability(companyId, payload, externalClient = null) {
    const client = externalClient || pool;
    const id = payload.id || `liab-${Date.now()}`;
    const res = await client.query(
      `INSERT INTO liabilities (id, company_id, name, type, creditor, amount, due_date, status, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW(),NOW()) RETURNING *`,
      [id, companyId, payload.name || null, payload.type || null, payload.creditor || null, payload.amount || 0, payload.dueDate || null, payload.status || 'Current']
    );
    return res.rows[0] || null;
  },

  async markLiabilityPaid(companyId, id) {
    const res = await pool.query(`UPDATE liabilities SET status = 'Paid', updated_at = NOW() WHERE company_id = $1 AND id = $2 RETURNING *`, [companyId, id]);
    return res.rows[0] || null;
  },

  async updateLiabilityStatus(companyId, id, status) {
    const res = await pool.query(`UPDATE liabilities SET status = $3, updated_at = NOW() WHERE company_id = $1 AND id = $2 RETURNING *`, [companyId, id, status]);
    return res.rows[0];
  },

  async getOpenLoans(companyId) {
    // Return summaries of both active loans and open liabilities
    const loansRes = await pool.query(
      `SELECT SUM(outstanding_balance) as total_loan_balance, COUNT(*) as active_loan_count 
       FROM loans 
       WHERE company_id = $1 AND status = 'Active'`,
      [companyId]
    );
    const liabRes = await pool.query(
      `SELECT SUM(amount) as total_liability_balance, COUNT(*) as open_liability_count 
       FROM liabilities 
       WHERE company_id = $1 AND status != 'Paid' AND status != 'Reversed'`,
      [companyId]
    );

    return {
      active_loans: {
        count: Number(loansRes.rows[0]?.active_loan_count || 0),
        total_balance: Number(loansRes.rows[0]?.total_loan_balance || 0)
      },
      open_liabilities: {
        count: Number(liabRes.rows[0]?.open_liability_count || 0),
        total_balance: Number(liabRes.rows[0]?.total_liability_balance || 0)
      }
    };
  }
};

export default LoanModel;
