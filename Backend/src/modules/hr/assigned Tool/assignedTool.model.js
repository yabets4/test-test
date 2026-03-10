import pool from '../../../loaders/db.loader.js';

const AssignedToolModel = {
  async create(companyId, payload, createdBy) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. SELECT FOR UPDATE on assets
      const assetRes = await client.query(
        `SELECT status FROM assets WHERE company_id = $1 AND asset_id = $2 FOR UPDATE`,
        [companyId, payload.asset_id]
      );

      if (assetRes.rows.length === 0) {
        throw new Error('Asset not found');
      }

      if (assetRes.rows[0].status !== 'available') {
        throw new Error('Asset not available for assignment');
      }

      // 2. Insert into assigned_tools
      const res = await client.query(
        `INSERT INTO assigned_tools
         (company_id, asset_id, employee_id, assignment_date, return_date, status, notes, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,NOW(),NOW()) RETURNING *`,
        [
          companyId,
          payload.asset_id,
          payload.employee_id,
          payload.assignment_date || new Date(),
          payload.return_date || null,
          payload.status || 'assigned',
          payload.notes || null,
        ]
      );
      const assignedTool = res.rows[0];

      // 3. Update asset status and assigned_to
      await client.query(
        `UPDATE assets SET status = 'assigned', assigned_to = $3 WHERE company_id = $1 AND asset_id = $2`,
        [companyId, payload.asset_id, payload.employee_id]
      );

      // 4. Log the action
      await client.query(
        `INSERT INTO tool_assignment_logs (company_id, asset_id, employee_id, action, created_by)
         VALUES ($1, $2, $3, 'assigned', $4)`,
        [companyId, payload.asset_id, payload.employee_id, createdBy]
      );

      await client.query('COMMIT');
      return assignedTool;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async update(companyId, id, payload, modifiedBy) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const oldRecRes = await client.query(`SELECT * FROM assigned_tools WHERE company_id = $1 AND id = $2 FOR UPDATE`, [companyId, id]);
      if (oldRecRes.rows.length === 0) throw new Error('Assigned tool record not found');
      const oldRec = oldRecRes.rows[0];

      const returnDate = payload.return_date !== undefined ? payload.return_date : oldRec.return_date;

      const res = await client.query(
        `UPDATE assigned_tools SET
           employee_id = COALESCE($1, employee_id),
           assignment_date = COALESCE($2, assignment_date), 
           return_date = $3, 
           status = COALESCE($4, status), 
           notes = COALESCE($5, notes), 
           updated_at = NOW()
         WHERE company_id = $6 AND id = $7 RETURNING *`,
        [
          payload.employee_id,
          payload.assignment_date,
          returnDate,
          payload.status,
          payload.notes,
          companyId,
          id,
        ]
      );

      const newRec = res.rows[0];

      // If the tool is being returned or status is changing to something that means it's no longer 'assigned'
      if (returnDate !== null && oldRec.return_date === null) {
        // Lock the asset
        await client.query(`SELECT 1 FROM assets WHERE company_id = $1 AND asset_id = $2 FOR UPDATE`, [companyId, oldRec.asset_id]);

        let logAction = 'returned';
        if (payload.status === 'maintenance') logAction = 'damaged';
        else if (payload.status === 'disposed') logAction = 'lost';

        await client.query(
          `INSERT INTO tool_assignment_logs (company_id, asset_id, employee_id, action, created_by)
             VALUES ($1, $2, $3, $4, $5)`,
          [companyId, oldRec.asset_id, oldRec.employee_id, logAction, modifiedBy]
        );

        // Note: The database trigger `trigger_auto_return_asset` on assigned_tools 
        // will automatically handle updating `assets.status = 'available'` and `assigned_to = NULL`.
      }

      await client.query('COMMIT');
      return newRec;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async delete(companyId, id) {
    const res = await pool.query(`DELETE FROM assigned_tools WHERE company_id = $1 AND id = $2 RETURNING id`, [companyId, id]);
    return res.rows[0] || null;
  },

  async getById(companyId, id) {
    const res = await pool.query(
      `SELECT t.*, a.asset_name, a.category as asset_type, e.first_name || ' ' || e.last_name as employee_name
       FROM assigned_tools t
       JOIN assets a ON t.asset_id = a.asset_id AND t.company_id = a.company_id
       JOIN employees e ON t.employee_id = e.employee_id AND t.company_id = e.company_id
       WHERE t.company_id = $1 AND t.id = $2 LIMIT 1`,
      [companyId, id]
    );
    return res.rows[0] || null;
  },

  async list(companyId, filters = {}) {
    let q = `SELECT t.*, a.asset_name, a.category as asset_type, e.first_name || ' ' || e.last_name as employee_name
             FROM assigned_tools t
             JOIN assets a ON t.asset_id = a.asset_id AND t.company_id = a.company_id
             JOIN employees e ON t.employee_id = e.employee_id AND t.company_id = e.company_id
             WHERE t.company_id = $1`;
    const params = [companyId];
    if (filters.employee_id) {
      params.push(filters.employee_id);
      q += ` AND t.employee_id = $${params.length}`;
    }
    q += ` ORDER BY t.created_at DESC`;
    const res = await pool.query(q, params);
    return res.rows || [];
  }
};

export default AssignedToolModel;
