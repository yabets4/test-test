import model from './procurement.model.js';
export default {
  list: (p, o) => model.findAll(p, o),
  get: (p, id) => model.findById(p, id),
  create: (p, d) => model.create(p, d),
  update: (p, id, d) => model.update(p, id, d),
  remove: (p, id) => model.remove(p, id),

  // Cross-module integration methods
  async verifyPOLine(companyId, poId, itemId) {
    // If the table doesn't exist yet in the schema, this will fail safely.
    // In a full implementation, this calls the ProcurementModel.
    const pool = (await import('../../loaders/db.loader.js')).default;
    const res = await pool.query(
      `SELECT * FROM purchase_order_lines WHERE company_id = $1 AND po_id = $2 AND item_id = $3 LIMIT 1`,
      [companyId, poId, itemId]
    );
    return res.rows[0] || null;
  }
};
