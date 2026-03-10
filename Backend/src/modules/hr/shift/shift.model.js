import pool from '../../../loaders/db.loader.js';

export const ShiftModel = {
  // --- Shift Patterns (Templates) ---
  async createPattern(companyId, data) {
    const { rows } = await pool.query(
      `INSERT INTO shift_patterns (company_id, name, start_time, end_time, recurrence_rule, shift_type, effective_from, effective_to)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [companyId, data.name, data.start_time, data.end_time, data.recurrence_rule, data.shift_type || 'regular', data.effective_from || new Date(), data.effective_to || null]
    );
    return rows[0];
  },

  async updatePattern(companyId, id, data) {
    const { rows } = await pool.query(
      `UPDATE shift_patterns SET 
       name = COALESCE($1, name),
       start_time = COALESCE($2, start_time),
       end_time = COALESCE($3, end_time),
       shift_type = COALESCE($4, shift_type),
       effective_to = $5,
       updated_at = NOW()
       WHERE company_id = $6 AND id = $7 RETURNING *`,
      [data.name, data.start_time, data.end_time, data.shift_type, data.effective_to, companyId, id]
    );
    return rows[0];
  },

  async listPatterns(companyId) {
    const { rows } = await pool.query(`SELECT * FROM shift_patterns WHERE company_id = $1 ORDER BY effective_from DESC`, [companyId]);
    return rows;
  },

  // --- Employee Shift Assignments ---
  async assignShift(companyId, data) {
    const { rows } = await pool.query(
      `INSERT INTO employee_shift_assignments (company_id, employee_id, shift_pattern_id, start_date, end_date)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [companyId, data.employee_id, data.shift_pattern_id, data.start_date || new Date(), data.end_date || null]
    );
    return rows[0];
  },

  async listAssignments(companyId, employeeId = null) {
    let q = `SELECT sa.*, sp.name as pattern_name, sp.start_time, sp.end_time, sp.shift_type 
             FROM employee_shift_assignments sa
             JOIN shift_patterns sp ON sa.shift_pattern_id = sp.id
             WHERE sa.company_id = $1`;
    const params = [companyId];
    if (employeeId) {
      params.push(employeeId);
      q += ` AND sa.employee_id = $2`;
    }
    q += ` ORDER BY sa.start_date DESC`;
    const { rows } = await pool.query(q, params);
    return rows;
  }
};

export default ShiftModel;
