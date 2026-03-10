import pool from '../../../loaders/db.loader.js';
import { ProjectModel } from '../project/project.model.js';
import dbHelpers from '../../../utils/db.helpers.js';

export const TaskModel = {
  async create(companyId, projectId, data) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // validate assignee exists for this company; if not, null it to avoid FK violation
      let assigneeId = data.assignee_id || null;
      if (assigneeId) {
        if (!(await dbHelpers.userExists(client, companyId, assigneeId))) {
          assigneeId = null;
        }
      }
      const insertQuery = `
        INSERT INTO project_tasks (
          company_id, project_id, name, description, status, priority, assignee_id, start_date, due_date, progress,
          qc_required, labor_hours, material_costs, materials_used, tools_used, dependencies,
          difficulty_multiplier, qc_result, rework_reason, completed_at,
          weight, is_weight_auto, linked_bom_rule_id
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16, $17, $18, $19, $20, $21, $22, $23
        ) RETURNING id;
      `;
      const values = [
        companyId,
        projectId,
        data.name,
        data.description || null,
        data.status || 'Not Started',
        data.priority || 'Medium',
        assigneeId,
        data.start_date || null,
        data.due_date || null,
        data.progress || 0,
        data.qc_required || false,
        data.labor_hours || 0,
        data.material_costs || 0,
        data.materials_used ? JSON.stringify(data.materials_used) : null,
        data.tools_used ? JSON.stringify(data.tools_used) : null,
        data.dependencies ? JSON.stringify(data.dependencies) : null,
        data.difficulty_multiplier || 1.0,
        data.qc_result || null,
        data.rework_reason || null,
        (data.progress === 100 || data.status === 'Completed') ? (data.completed_at || new Date()) : null,
        data.weight || 0,
        data.is_weight_auto !== undefined ? data.is_weight_auto : true,
        data.linked_bom_rule_id || null
      ];

      const { rows } = await client.query(insertQuery, values);
      const newId = rows[0].id;
      // generate task_id like TSK-000001
      const taskId = `TSK-${String(newId).padStart(6, '0')}`;
      await client.query('UPDATE project_tasks SET task_id = $2 WHERE id = $1', [newId, taskId]);

      // Rebalance Weights
      await TaskModel._rebalanceWeights(client, companyId, projectId);

      // Trigger Project Actuals Sync
      await ProjectModel.syncProjectActuals(client, companyId, projectId);

      await client.query('COMMIT');
      const { rows: r } = await pool.query(`
        SELECT t.*, u.name as assignee_name, p.name as project_name 
        FROM project_tasks t
        LEFT JOIN user_profiles u ON t.assignee_id = u.user_id AND t.company_id = u.company_id
        LEFT JOIN projects p ON t.project_id = p.project_id AND t.company_id = p.company_id
        WHERE t.id = $1
      `, [newId]);
      return r[0];
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  },

  async findAll(companyId, projectId) {
    const query = `
      SELECT t.*, u.name as assignee_name, p.name as project_name 
      FROM project_tasks t
      LEFT JOIN user_profiles u ON t.assignee_id = u.user_id AND t.company_id = u.company_id
      LEFT JOIN projects p ON t.project_id = p.project_id AND t.company_id = p.company_id
      WHERE t.company_id = $1 AND t.project_id = $2 
      ORDER BY t.created_at
    `;
    const { rows } = await pool.query(query, [companyId, projectId]);
    return rows;
  },

  async findById(companyId, projectId, taskId) {
    const query = `
      SELECT t.*, u.name as assignee_name, p.name as project_name 
      FROM project_tasks t
      LEFT JOIN user_profiles u ON t.assignee_id = u.user_id AND t.company_id = u.company_id
      LEFT JOIN projects p ON t.project_id = p.project_id AND t.company_id = p.company_id
      WHERE t.company_id = $1 AND t.project_id = $2 AND (t.task_id = $3 OR t.id::text = $3) 
      LIMIT 1
    `;
    const { rows } = await pool.query(query, [companyId, projectId, taskId]);
    return rows[0];
  },

  async update(companyId, projectId, taskId, data) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Get current task state to check for status changes
      const { rows: currentRows } = await client.query(
        'SELECT * FROM project_tasks WHERE company_id = $1 AND project_id = $2 AND (task_id = $3 OR id::text = $3) FOR UPDATE',
        [companyId, projectId, taskId]
      );
      if (currentRows.length === 0) throw new Error('Task not found');
      const currentTask = currentRows[0];

      // Feature A: Dependency Enforcement
      if ((data.status === 'Completed' || data.progress === 100) && currentTask.status !== 'Completed') {
        const dependencies = typeof currentTask.dependencies === 'string'
          ? JSON.parse(currentTask.dependencies)
          : (currentTask.dependencies || []);

        if (dependencies.length > 0) {
          const placeholders = dependencies.map((_, i) => `$${i + 3}`).join(', ');
          const { rows: depTasks } = await client.query(
            `SELECT task_id, name, status FROM project_tasks WHERE company_id = $1 AND project_id = $2 AND task_id IN (${placeholders})`,
            [companyId, projectId, ...dependencies]
          );

          const incompleteDeps = depTasks.filter(t => t.status !== 'Completed');
          if (incompleteDeps.length > 0) {
            const depNames = incompleteDeps.map(t => `'${t.name}' (${t.task_id})`).join(', ');
            throw new Error(`Cannot complete task. Blocking tasks: ${depNames}`);
          }
        }
      }

      // 2. Perform Update
      const query = `
        UPDATE project_tasks SET
          name = $4,
          description = $5,
          status = $6,
          priority = $7,
          assignee_id = $8,
          start_date = $9,
          due_date = $10,
          progress = $11,
          qc_required = $12,
          labor_hours = $13,
          material_costs = $14,
          materials_used = $15,
          tools_used = $16,
          dependencies = $17,
          difficulty_multiplier = $18,
          qc_result = $19,
          rework_reason = $20,
          completed_at = $21,
          weight = $22,
          is_weight_auto = $23,
          linked_bom_rule_id = $24,
          updated_at = NOW()
        WHERE company_id = $1 AND project_id = $2 AND (task_id = $3 OR id::text = $3)
        RETURNING *;
      `;
      // validate assignee exists for this company
      let assigneeId = data.assignee_id || null;
      if (assigneeId) {
        if (!(await dbHelpers.userExists(client, companyId, assigneeId))) assigneeId = null;
      }

      // Handle completed_at logic
      let completedAt = currentTask.completed_at;
      if ((data.status === 'Completed' || data.progress === 100) && (currentTask.status !== 'Completed' && currentTask.progress !== 100)) {
        completedAt = data.completed_at || new Date();
      } else if (data.status !== 'Completed' && data.progress < 100) {
        completedAt = null;
      }

      const values = [
        companyId, projectId, taskId,
        data.name, data.description || null, data.status || 'Not Started', data.priority || 'Medium',
        assigneeId, data.start_date || null, data.due_date || null, data.progress || 0,
        data.qc_required || false, data.labor_hours || 0, data.material_costs || 0,
        data.materials_used ? JSON.stringify(data.materials_used) : null,
        data.tools_used ? JSON.stringify(data.tools_used) : null,
        data.dependencies ? JSON.stringify(data.dependencies) : null,
        data.difficulty_multiplier || 1.0,
        data.qc_result || null,
        data.rework_reason || null,
        completedAt,
        data.weight,
        data.is_weight_auto,
        data.linked_bom_rule_id
      ];
      const { rows } = await client.query(query, values);
      const updatedTask = rows[0];

      // 3. Logic: If task just became 'Completed', consume materials
      if (updatedTask.status === 'Completed' && currentTask.status !== 'Completed') {
        const materials = data.materials_used || (typeof updatedTask.materials_used === 'string' ? JSON.parse(updatedTask.materials_used) : updatedTask.materials_used) || [];
        if (Array.isArray(materials) && materials.length > 0) {
          await ProjectModel.consumeMaterials(client, companyId, projectId, materials);
        }
      }

      // 4. Rebalance Weights
      await TaskModel._rebalanceWeights(client, companyId, projectId);

      // 5. Trigger Project Actuals Sync
      await ProjectModel.syncProjectActuals(client, companyId, projectId);

      await client.query('COMMIT');
      return updatedTask;
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  },

  async remove(companyId, projectId, taskId) {
    const { rowCount } = await pool.query('DELETE FROM project_tasks WHERE company_id = $1 AND project_id = $2 AND (task_id = $3 OR id::text = $3)', [companyId, projectId, taskId]);
    return rowCount > 0;
  },

  async _rebalanceWeights(client, companyId, projectId) {
    // 1. Fetch all tasks
    const { rows: tasks } = await client.query(
      'SELECT id, weight, is_weight_auto FROM project_tasks WHERE company_id = $1 AND project_id = $2',
      [companyId, projectId]
    );

    if (tasks.length === 0) return;

    let manualTotal = 0;
    let autoCount = 0;

    tasks.forEach(t => {
      if (t.is_weight_auto) {
        autoCount++;
      } else {
        manualTotal += Number(t.weight || 0);
      }
    });

    if (manualTotal > 100.01) { // slight buffer for float precision
      throw new Error(`Total fixed task weight (${manualTotal.toFixed(2)}%) exceeds 100%. Please adjust manual weights.`);
    }

    // 2. Calculate Auto Weight
    let autoWeight = 0;
    if (autoCount > 0) {
      const remaining = Math.max(0, 100 - manualTotal);
      autoWeight = remaining / autoCount;
    }

    // 3. Update Auto Tasks
    // Optimization: Only update if changed? For now, simple update.
    if (autoCount > 0) {
      await client.query(
        'UPDATE project_tasks SET weight = $1 WHERE company_id = $2 AND project_id = $3 AND is_weight_auto = TRUE',
        [autoWeight, companyId, projectId]
      );
    }
  }
};

export default TaskModel;
