import pool from '../../../loaders/db.loader.js';

const ToolAssignmentModel = {
    findAll: async (company_id) => {
        const joinCondition = 'tm.id = pta.tool_id';
        const statusCondition = " AND pta.status IN ('Assigned', 'In Use')";

        const query = `
            SELECT 
                tm.id,
                tm.name,
                tm.type,
                tm.location,
                tm.status,
                tm.next_maintenance_date,
                pta.project_id,
                p.name as project_name,
                pta.assigned_employee_id,
                e.name as assigned_employee_name,
                pta.end_date as return_due
            FROM tools_machinery tm
            LEFT JOIN project_tool_assignments pta ON ${joinCondition}${statusCondition}
            LEFT JOIN projects p ON pta.project_id = p.project_id AND pta.company_id = p.company_id
            LEFT JOIN employees e ON pta.assigned_employee_id = e.employee_id AND pta.company_id = e.company_id
            WHERE tm.company_id = $1
            ORDER BY tm.name;
        `;

        const { rows } = await pool.query(query, [company_id]);
        return rows;
    },

    /**
     * Creates a new tool assignment.
     */
    create: async (data) => {
        const {
            company_id,
            project_id,
            tool_id,
            assigned_employee_id,
            start_date,
            end_date,
            notes
        } = data;

        // Tool conflict detection
        if (start_date && end_date) {
            const conflictQuery = `
                SELECT project_id FROM project_tool_assignments
                WHERE tool_id = $1 AND company_id = $4
                  AND status IN ('Assigned', 'In Use')
                  AND NOT (end_date < $2 OR start_date > $3)
                LIMIT 1
            `;
            const { rows: conflictRows } = await pool.query(conflictQuery, [tool_id, start_date, end_date, company_id]);
            if (conflictRows.length > 0) {
                throw new Error(`Tool conflict: Tool ${tool_id} is already assigned to project ${conflictRows[0].project_id} during this time.`);
            }
        }

        const query = `
            INSERT INTO project_tool_assignments (
                company_id, project_id, tool_id, assigned_employee_id, start_date, end_date, notes, status
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'Assigned')
            RETURNING *;
        `;
        const values = [company_id, project_id, tool_id, assigned_employee_id, start_date, end_date, notes];
        const { rows } = await pool.query(query, values);

        await pool.query(`UPDATE tools_machinery SET status = 'In Use' WHERE company_id = $1 AND id = $2`, [company_id, tool_id]);

        return rows[0];
    },

    /**
     * Updates an existing tool assignment.
     */
    update: async (id, data) => {
        const {
            project_id,
            tool_id,
            assigned_employee_id,
            start_date,
            end_date,
            status,
            notes
        } = data;

        if (start_date && end_date && (status === 'Assigned' || status === 'In Use')) {
            // we need company_id for the query, let's just get it since we are updating
            const { rows: currRows } = await pool.query('SELECT company_id FROM project_tool_assignments WHERE id = $1', [id]);
            if (currRows.length > 0) {
                const company_id = currRows[0].company_id;
                const conflictQuery = `
                    SELECT project_id FROM project_tool_assignments
                    WHERE tool_id = $1 AND company_id = $5
                      AND status IN ('Assigned', 'In Use')
                      AND NOT (end_date < $2 OR start_date > $3)
                      AND id != $4
                    LIMIT 1
                `;
                const { rows: conflictRows } = await pool.query(conflictQuery, [tool_id, start_date, end_date, id, company_id]);
                if (conflictRows.length > 0) {
                    throw new Error(`Tool conflict: Tool ${tool_id} is already assigned to project ${conflictRows[0].project_id} during this time.`);
                }
            }
        }

        const query = `
            UPDATE project_tool_assignments
            SET 
                project_id = $1,
                tool_id = $2,
                assigned_employee_id = $3,
                start_date = $4,
                end_date = $5,
                status = $6,
                notes = $7,
                updated_at = NOW()
            WHERE id = $8
            RETURNING *;
        `;
        const values = [project_id, tool_id, assigned_employee_id, start_date, end_date, status, notes, id];
        const { rows } = await pool.query(query, values);

        if (status === 'Returned') {
            await pool.query(`UPDATE tools_machinery SET status = 'Available' WHERE id = $1`, [tool_id]);
        } else if (status === 'Assigned' || status === 'In Use') {
            await pool.query(`UPDATE tools_machinery SET status = 'In Use' WHERE id = $1`, [tool_id]);
        }

        return rows[0];
    },

    /**
     * Deletes a tool assignment.
     */
    delete: async (id) => {
        const query = 'DELETE FROM project_tool_assignments WHERE id = $1 RETURNING *;';
        const { rows } = await pool.query(query, [id]);
        if (rows.length > 0) {
            await pool.query(`UPDATE tools_machinery SET status = 'Available' WHERE id = $1`, [rows[0].tool_id]);
        }
        return rows[0];
    }
};

export default ToolAssignmentModel;
