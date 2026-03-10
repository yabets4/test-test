import pool from '../../../loaders/db.loader.js';

export default class PaymentsModel {
  constructor() { }

  async createPayment(companyId, paymentData) {
    const {
      billing_contact_name,
      billing_email,
      billing_address,
      payment_method,
      payment_details,
      status = 'initiated',
      amount,
      currency = 'ETB',
      pricing_tier_id,
      pricing_version,
      transaction_reference,
      duration_months = 1
    } = paymentData;

    const res = await pool.query(
      `
      INSERT INTO payments 
      (company_id, billing_contact_name, billing_email, billing_address, payment_method, payment_details,
       status, amount, currency, pricing_tier_id, pricing_version, transaction_reference, duration_months)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *;
      `,
      [companyId, billing_contact_name, billing_email, billing_address, payment_method, payment_details,
        status, amount, currency, pricing_tier_id, pricing_version, transaction_reference, duration_months]
    );
    return res.rows[0];
  }

  async getPaymentsByCompany(companyId) {
    const res = await pool.query(
      `SELECT * FROM payments WHERE company_id = $1 ORDER BY created_at DESC`,
      [companyId]
    );
    return res.rows;
  }

  async getPendingPayments() {
    const res = await pool.query(
      `SELECT p.*, c.company_name, t.name as tier_name 
       FROM payments p
       JOIN companies c ON p.company_id = c.company_id
       LEFT JOIN pricing_tiers t ON p.pricing_tier_id = t.tier_id
       WHERE p.status = 'pending' AND p.payment_method = 'Bank Transfer'
       ORDER BY p.created_at ASC`
    );
    return res.rows;
  }

  async getPaymentById(paymentId) {
    const res = await pool.query(
      `SELECT * FROM payments WHERE id = $1`,
      [paymentId]
    );
    return res.rows[0];
  }

  async updatePaymentStatus(paymentId, status, extraData = {}) {
    const {
      starts_at,
      expires_at,
      reviewed_by,
      rejection_reason,
      transaction_reference
    } = extraData;

    // Dynamically build update query based on provided data
    let query = `UPDATE payments SET status = $1, updated_at = NOW()`;
    const values = [status];
    let idx = 2;

    if (starts_at) { query += `, starts_at = $${idx++}`; values.push(starts_at); }
    if (expires_at) { query += `, expires_at = $${idx++}`; values.push(expires_at); }
    if (reviewed_by) { query += `, reviewed_by = $${idx++}`; values.push(reviewed_by); }
    if (rejection_reason) { query += `, rejection_reason = $${idx++}`; values.push(rejection_reason); }
    if (transaction_reference) { query += `, transaction_reference = $${idx++}`; values.push(transaction_reference); }

    query += ` WHERE id = $${idx} RETURNING *`;
    values.push(paymentId);

    const res = await pool.query(query, values);
    return res.rows[0];
  }

  async updatePaymentEvidence(paymentId, proofUrl) {
    const res = await pool.query(
      `UPDATE payments SET proof_url = $1, status = 'pending', updated_at = NOW() WHERE id = $2 RETURNING *`,
      [proofUrl, paymentId]
    );
    return res.rows[0];
  }

  async updatePayment(paymentId, data) {
    const fields = [];
    const values = [];
    let idx = 1;

    for (const [key, value] of Object.entries(data)) {
      fields.push(`${key} = $${idx}`);
      values.push(value);
      idx++;
    }

    if (fields.length === 0) return null;

    values.push(paymentId);
    const res = await pool.query(
      `UPDATE payments SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    return res.rows[0];
  }
}
