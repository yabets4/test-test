import pool from '../../../loaders/db.loader.js';

export default class LeaveRequestModel {
  // --- Leave Requests ---
  async findAll(companyId, { employee_id, status, limit = 50, offset = 0 } = {}) {
    const clauses = ['company_id = $1'];
    const params = [companyId];
    let idx = 2;
    if (employee_id) {
      clauses.push(`employee_id = $${idx++}`);
      params.push(employee_id);
    }
    if (status) {
      clauses.push(`status = $${idx++}`);
      params.push(status);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const q = `SELECT * FROM leave_requests ${where} ORDER BY created_at DESC LIMIT $${idx++} OFFSET $${idx++}`;
    params.push(limit, offset);
    const { rows } = await pool.query(q, params);
    return rows;
  }

  async findById(companyId, id) {
    const { rows } = await pool.query(
      `SELECT * FROM leave_requests WHERE company_id = $1 AND id = $2`,
      [companyId, id]
    );
    return rows[0] || null;
  }

  async findByEmployeeId(companyId, employeeId) {
    const { rows } = await pool.query(
      `SELECT * FROM leave_requests WHERE company_id = $1 AND employee_id = $2 ORDER BY created_at DESC`,
      [companyId, employeeId]
    );
    return rows;
  }

  async create(companyId, data) {
    const {
      employee_id, leave_policy_id, start_date, end_date,
      reason, approver_comments, created_by
    } = data;

    // Fetch policy to take snapshot
    const { rows: policyRows } = await pool.query(
      `SELECT * FROM leave_policies WHERE company_id = $1 AND id = $2`,
      [companyId, leave_policy_id]
    );
    const policy = policyRows[0];
    if (!policy) throw new Error('Leave policy not found');

    const { rows } = await pool.query(
      `INSERT INTO leave_requests 
      (company_id, employee_id, leave_policy_id, start_date, end_date, reason, approver_comments, created_by, snapshot_days_per_year, snapshot_is_paid) 
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *`,
      [
        companyId, employee_id, leave_policy_id, start_date, end_date,
        reason || null, approver_comments || null, created_by || null,
        policy.days_per_year, policy.is_paid
      ]
    );

    return rows[0];
  }

  async update(companyId, id, data) {
    const allowed = ['employee_id', 'leave_type', 'start_date', 'end_date', 'reason', 'approver_comments', 'created_by', 'status'];
    const fields = [];
    const params = [companyId, id];
    let idx = 3;
    for (const k of allowed) {
      if (k in data) {
        fields.push(`${k} = $${idx++}`);
        params.push(data[k]);
      }
    }
    if (fields.length === 0) return null;
    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    const q = `UPDATE leave_requests SET ${fields.join(', ')} WHERE company_id = $1 AND id = $2 RETURNING *`;
    const { rows } = await pool.query(q, params);
    return rows[0] || null;
  }

  async delete(companyId, id) {
    const { rows } = await pool.query(
      `DELETE FROM leave_requests WHERE company_id = $1 AND id = $2 RETURNING *`,
      [companyId, id]
    );
    return rows[0] || null;
  }

  async approve(companyId, id, approver_comments) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Load the leave request and policy with FOR UPDATE lock on the request
      const { rows: reqRows } = await client.query(
        `SELECT r.*, p.is_active as policy_active 
         FROM leave_requests r 
         JOIN leave_policies p ON r.leave_policy_id = p.id
         WHERE r.company_id = $1 AND r.id = $2 FOR UPDATE`,
        [companyId, id]
      );
      const lr = reqRows[0];
      if (!lr) {
        await client.query('ROLLBACK');
        return null;
      }

      if (lr.status === 'Approved') {
        await client.query('ROLLBACK');
        return lr;
      }

      // 2. Fetch/Create employee's leave balance row (lock it with FOR UPDATE)
      // If balance row doesn't exist, we'll create it on the fly during first approval if needed
      // (or it should be created during employee onboarding/policy assignment)
      const { rows: balRows } = await client.query(
        `SELECT * FROM employee_leave_balances 
         WHERE company_id = $1 AND employee_id = $2 AND leave_policy_id = $3 FOR UPDATE`,
        [companyId, lr.employee_id, lr.leave_policy_id]
      );

      let bal = balRows[0];
      if (!bal) {
        // Initialize balance row if missing
        const { rows: newBalRows } = await client.query(
          `INSERT INTO employee_leave_balances (company_id, employee_id, leave_policy_id) 
            VALUES ($1,$2,$3) RETURNING *`,
          [companyId, lr.employee_id, lr.leave_policy_id]
        );
        bal = newBalRows[0];
      }

      const requestedDays = Number(lr.number_of_days || 0);
      const remaining = Number(bal.accrued_days || 0) + Number(bal.carryover_days || 0) - Number(bal.used_days || 0);

      if (requestedDays > remaining) {
        await client.query('ROLLBACK');
        throw new Error(`Insufficient leave balance. Remaining: ${remaining} days.`);
      }

      // 3. Update leave_requests status
      const { rows: updatedRows } = await client.query(
        `UPDATE leave_requests SET 
           status='Approved', 
           approver_comments=$1, 
           updated_at=NOW(),
           approved_by_manager_at=NOW()  -- simple manager approval for now
         WHERE company_id = $2 AND id = $3 RETURNING *`,
        [approver_comments || null, companyId, id]
      );

      // 4. Increment used_days
      await client.query(
        `UPDATE employee_leave_balances 
         SET used_days = used_days + $1, updated_at = NOW() 
         WHERE company_id = $2 AND employee_id = $3 AND leave_policy_id = $4`,
        [requestedDays, companyId, lr.employee_id, lr.leave_policy_id]
      );

      await client.query('COMMIT');
      return updatedRows[0] || null;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async reject(companyId, id, approver_comments) {
    const { rows } = await pool.query(
      `UPDATE leave_requests
       SET status='Rejected', approver_comments=$1, updated_at=NOW()
       WHERE company_id = $2 AND id=$3
       RETURNING *`,
      [approver_comments || null, companyId, id]
    );
    return rows[0] || null;
  }
}