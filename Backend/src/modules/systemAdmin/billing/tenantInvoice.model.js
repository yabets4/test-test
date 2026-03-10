import pool from '../../../loaders/db.loader.js';

export default class TenantInvoiceModel {
    async listAllInvoices() {
        const res = await pool.query(`
      SELECT i.*, p.company_name 
      FROM tenant_invoices i
      LEFT JOIN company_profiles p ON i.company_id = p.company_id
      ORDER BY i.created_at DESC
    `);
        return res.rows;
    }

    async getInvoicesByCompany(company_id) {
        const res = await pool.query(
            `SELECT * FROM tenant_invoices WHERE company_id = $1 ORDER BY created_at DESC`,
            [company_id]
        );
        return res.rows;
    }

    async getInvoiceById(id) {
        const res = await pool.query(
            `SELECT * FROM tenant_invoices WHERE id = $1`,
            [id]
        );
        return res.rows[0];
    }

    async createInvoice(data) {
        const { company_id, invoice_number, billing_period, amount, status } = data;
        const res = await pool.query(
            `INSERT INTO tenant_invoices (company_id, invoice_number, billing_period, amount, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
            [company_id, invoice_number, billing_period, amount, status || 'Pending']
        );
        return res.rows[0];
    }

    async updateInvoiceStatus(id, status) {
        const res = await pool.query(
            `UPDATE tenant_invoices SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
            [status, id]
        );
        return res.rows[0];
    }
}
