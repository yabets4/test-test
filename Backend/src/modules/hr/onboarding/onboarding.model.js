import pool from '../../../loaders/db.loader.js';

export const OnboardingModel = {
  // --- Templates ---
  async createTemplate(companyId, data) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows: templateRows } = await client.query(
        `INSERT INTO onboarding_templates (company_id, name, description, department_id, employee_type, type)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
        [companyId, data.name, data.description || null, data.department_id || 'General', data.employee_type || 'all', data.type || 'onboarding']
      );
      const template = templateRows[0];

      if (Array.isArray(data.tasks)) {
        for (let i = 0; i < data.tasks.length; i++) {
          const t = data.tasks[i];
          await client.query(
            `INSERT INTO onboarding_template_tasks (template_id, task_name, assigned_department_id, order_index, due_in_days, priority_level, requires_blocking)
             VALUES ($1,$2,$3,$4,$5,$6,$7)`,
            [template.id, t.task_name, t.assigned_department_id || 'General', i, t.due_in_days || 1, t.priority_level || 'medium', t.requires_blocking !== false]
          );
        }
      }

      await client.query('COMMIT');
      return { ...template, tasks: data.tasks || [] };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async listTemplates(companyId, type = 'onboarding') {
    const { rows } = await pool.query(
      `SELECT t.*, 
        (SELECT json_agg(tk ORDER BY tk.order_index) FROM onboarding_template_tasks tk WHERE tk.template_id = t.id) as tasks
       FROM onboarding_templates t 
       WHERE t.company_id = $1 AND t.type = $2 
       ORDER BY t.created_at DESC`,
      [companyId, type]
    );
    return rows;
  },

  async getTemplate(companyId, id) {
    const { rows } = await pool.query(
      `SELECT t.*, 
        (SELECT json_agg(tk ORDER BY tk.order_index) FROM onboarding_template_tasks tk WHERE tk.template_id = t.id) as tasks
       FROM onboarding_templates t 
       WHERE t.company_id = $1 AND (t.id::text = $2) LIMIT 1`,
      [companyId, id]
    );
    return rows[0] || null;
  },

  // --- Processes ---
  async createProcess(companyId, data) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows: procRows } = await client.query(
        `INSERT INTO onboarding_processes (company_id, employee_id, template_id, start_date, status)
         VALUES ($1,$2,$3,$4,$5) RETURNING *`,
        [companyId, data.employee_id, data.template_id, data.start_date || new Date(), 'in_progress']
      );
      const process = procRows[0];

      // Copy tasks from template
      const { rows: templateTasks } = await pool.query(`SELECT * FROM onboarding_template_tasks WHERE template_id = $1 ORDER BY order_index`, [data.template_id]);

      for (const tt of templateTasks) {
        const dueDate = new Date(process.start_date);
        dueDate.setDate(dueDate.getDate() + tt.due_in_days);

        await client.query(
          `INSERT INTO onboarding_process_tasks (process_id, task_id, assigned_department_id, status, due_date, requires_blocking)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [process.id, tt.id, tt.assigned_department_id, 'pending', dueDate, tt.requires_blocking]
        );
      }

      await client.query('COMMIT');
      return process;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async listProcesses(companyId, opts = {}) {
    const params = [companyId];
    let where = 'WHERE p.company_id = $1';
    if (opts.employee_id) { params.push(opts.employee_id); where += ` AND p.employee_id = $${params.length}`; }
    if (opts.status) { params.push(opts.status); where += ` AND p.status = $${params.length}`; }

    const q = `
      SELECT p.*, e.name as employee_name, t.name as template_name,
        (SELECT json_agg(pt ORDER BY pt.due_date) FROM onboarding_process_tasks pt WHERE pt.process_id = p.id) as tasks
      FROM onboarding_processes p
      JOIN employees e ON p.employee_id = e.employee_id AND p.company_id = e.company_id
      JOIN onboarding_templates t ON p.template_id = t.id
      ${where} 
      ORDER BY p.created_at DESC`;
    const { rows } = await pool.query(q, params);
    return rows;
  },

  async getProcess(companyId, id) {
    const { rows } = await pool.query(
      `SELECT p.*, e.name as employee_name, t.name as template_name,
        (SELECT json_agg(pt ORDER BY pt.due_date) FROM onboarding_process_tasks pt WHERE pt.process_id = p.id) as tasks
      FROM onboarding_processes p
      JOIN employees e ON p.employee_id = e.employee_id AND p.company_id = e.company_id
      JOIN onboarding_templates t ON p.template_id = t.id
      WHERE p.company_id = $1 AND p.id::text = $2 LIMIT 1`,
      [companyId, id]
    );
    return rows[0] || null;
  },

  async updateTaskStatus(companyId, processId, ptTaskId, newStatus, notes = null) {
    const { rows } = await pool.query(
      `UPDATE onboarding_process_tasks 
       SET status = $1, completed_at = CASE WHEN $1 = 'completed' THEN NOW() ELSE NULL END, notes = $2
       WHERE id = $3 RETURNING *`,
      [newStatus, notes, ptTaskId]
    );

    // Check if all blocking tasks are done to possibly auto-complete process
    if (newStatus === 'completed') {
      const { rows: remainingBlocking } = await pool.query(
        `SELECT count(*) FROM onboarding_process_tasks WHERE process_id = $1 AND status != 'completed' AND requires_blocking = true`,
        [processId]
      );
      if (parseInt(remainingBlocking[0].count) === 0) {
        await pool.query(`UPDATE onboarding_processes SET status = 'completed', completed_at = NOW() WHERE id = $1`, [processId]);
      }
    }

    return rows[0];
  },

  async getOverdueTasks(companyId) {
    const { rows } = await pool.query(`
        SELECT pt.*, p.employee_id, e.name as employee_name, ott.task_name
        FROM onboarding_process_tasks pt
        JOIN onboarding_processes p ON pt.process_id = p.id
        JOIN onboarding_template_tasks ott ON pt.task_id = ott.id
        JOIN employees e ON p.employee_id = e.employee_id AND p.company_id = e.company_id
        WHERE p.company_id = $1 AND pt.status IN ('pending', 'in_progress') AND pt.due_date < CURRENT_DATE
      `, [companyId]);
    return rows;
  }
};

export default OnboardingModel;
