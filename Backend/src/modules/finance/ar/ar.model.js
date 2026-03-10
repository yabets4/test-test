import pool from '../../../loaders/db.loader.js';

export const ArModel = {
  async insertInvoice(companyId, data, externalClient = null) {
    const client = externalClient || await pool.connect();
    const shouldRelease = !externalClient;
    try {
      if (shouldRelease) await client.query('BEGIN');

      // Generate invoice id
      const nextRes = await client.query(
        `UPDATE companies SET next_ar_invoice_number = next_ar_invoice_number + 1 WHERE company_id = $1 RETURNING next_ar_invoice_number`,
        [companyId]
      );
      const nextNum = nextRes.rows[0]?.next_ar_invoice_number || Date.now();
      const invoice_id = `ARINV-${String(nextNum).padStart(6, '0')}`;

      await client.query(
        `INSERT INTO ar_invoices (company_id, invoice_id, invoice_number, customer_id, customer_name, invoice_date, due_date, description, total_amount, status, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW(),NOW()) RETURNING *`,
        [companyId, invoice_id, data.invoice_number || null, data.customer_id || null, data.customer_name || null, data.invoice_date || null, data.due_date || null, data.description || null, data.total_amount || 0, data.status || 'Draft']
      );

      if (Array.isArray(data.lines)) {
        let idx = 1;
        for (const l of data.lines) {
          await client.query(
            `INSERT INTO ar_invoice_lines (company_id, invoice_id, line_number, item_id, description, quantity, unit_price, line_amount)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
            [companyId, invoice_id, idx++, l.item_id || null, l.description || null, l.quantity || 0, l.unit_price || 0, l.line_amount || 0]
          );
        }
      }

      if (Array.isArray(data.attachments) && data.attachments.length > 0) {
        for (const a of data.attachments) {
          await client.query(
            `INSERT INTO ar_invoice_attachments (company_id, invoice_id, file_name, file_url, storage_name, created_at) VALUES ($1,$2,$3,$4,$5,NOW())`,
            [companyId, invoice_id, a.file_name || a.originalname || null, a.file_url || a.path || a.url || null, a.storage_name || a.filename || null]
          );
        }
      }


      if (shouldRelease) await client.query('COMMIT');
      return await this.findById(companyId, invoice_id);
    } catch (err) {
      if (shouldRelease) await client.query('ROLLBACK');
      throw err;
    } finally {
      if (shouldRelease) client.release();
    }
  },

  async findAll(companyId, { limit = 50, offset = 0 } = {}) {
    const res = await pool.query(
      `SELECT * FROM ar_invoices WHERE company_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
      [companyId, limit, offset]
    );
    return res.rows;
  },

  async findById(companyId, invoiceId) {
    const invoiceRes = await pool.query(`SELECT * FROM ar_invoices WHERE company_id = $1 AND invoice_id = $2 LIMIT 1`, [companyId, invoiceId]);
    const invoice = invoiceRes.rows[0] || null;
    if (!invoice) return null;
    const linesRes = await pool.query(`SELECT * FROM ar_invoice_lines WHERE company_id = $1 AND invoice_id = $2 ORDER BY line_number`, [companyId, invoiceId]);
    invoice.lines = linesRes.rows;
    const attachRes = await pool.query(`SELECT id, file_name, file_url, storage_name, created_at FROM ar_invoice_attachments WHERE company_id = $1 AND invoice_id = $2 ORDER BY created_at`, [companyId, invoiceId]);
    invoice.attachments = attachRes.rows;
    const paymentsRes = await pool.query(`SELECT id, payment_date, amount, method, reference, created_at, order_id FROM ar_payments WHERE company_id = $1 AND (invoice_id = $2 OR order_id = $2) ORDER BY created_at DESC`, [companyId, invoiceId]);
    invoice.payments = paymentsRes.rows;
    return invoice;
  },

  async addPayment(companyId, invoiceId, payload) {
    const res = await pool.query(`INSERT INTO ar_payments (company_id, invoice_id, payment_date, amount, method, reference, order_id, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,NOW()) RETURNING *`, [companyId, invoiceId, payload.payment_date || null, payload.amount || 0, payload.method || null, payload.reference || null, payload.order_id || null]);
    return res.rows[0];
  },

  async addOrderPayment(companyId, orderId, payload, externalClient = null) {
    const client = externalClient || pool;
    const res = await client.query(`INSERT INTO ar_payments (company_id, invoice_id, payment_date, amount, method, reference, order_id, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,NOW()) RETURNING *`, [companyId, payload.invoice_id || 'N/A', payload.payment_date || null, payload.amount || 0, payload.method || null, payload.reference || payload.order_id || null, orderId]);
    return res.rows[0];
  },

  async updateStatus(companyId, invoiceId, status) {
    const res = await pool.query(`UPDATE ar_invoices SET status = $3, updated_at = NOW() WHERE company_id = $1 AND invoice_id = $2 RETURNING *`, [companyId, invoiceId, status]);
    return res.rows[0] || null;
  },

  async getAging(companyId) {
    const res = await pool.query(
      `
      WITH InvoiceBalances AS (
        SELECT 
          i.invoice_id,
          i.total_amount,
          COALESCE(SUM(p.amount), 0) as paid_amount,
          i.total_amount - COALESCE(SUM(p.amount), 0) as balance,
          CURRENT_DATE - i.due_date as days_overdue
        FROM ar_invoices i
        LEFT JOIN ar_payments p ON i.company_id = p.company_id AND i.invoice_id = p.invoice_id
        WHERE i.company_id = $1 AND i.status NOT IN ('Draft', 'Reversed', 'Paid')
        GROUP BY i.invoice_id, i.total_amount, i.due_date
        HAVING i.total_amount - COALESCE(SUM(p.amount), 0) > 0
      )
      SELECT 
        SUM(CASE WHEN days_overdue <= 0 THEN balance ELSE 0 END) as current,
        SUM(CASE WHEN days_overdue > 0 AND days_overdue <= 30 THEN balance ELSE 0 END) as days_1_30,
        SUM(CASE WHEN days_overdue > 30 AND days_overdue <= 60 THEN balance ELSE 0 END) as days_31_60,
        SUM(CASE WHEN days_overdue > 60 AND days_overdue <= 90 THEN balance ELSE 0 END) as days_61_90,
        SUM(CASE WHEN days_overdue > 90 THEN balance ELSE 0 END) as days_90_plus,
        SUM(balance) as total_outstanding
      FROM InvoiceBalances
      `,
      [companyId]
    );
    const row = res.rows[0] || {};
    return {
      current: Number(row.current || 0),
      days_1_30: Number(row.days_1_30 || 0),
      days_31_60: Number(row.days_31_60 || 0),
      days_61_90: Number(row.days_61_90 || 0),
      days_90_plus: Number(row.days_90_plus || 0),
      total_outstanding: Number(row.total_outstanding || 0)
    };
  }
};

export default ArModel;
