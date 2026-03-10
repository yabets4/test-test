import pool from '../../../loaders/db.loader.js';

const ExpenseModel = {
    create: async (companyId, projectId, data) => {
        const query = `
            INSERT INTO project_expenses (
                company_id, project_id, category, amount, description, expense_date
            ) VALUES ($1, $2, $3, $4, $5, COALESCE($6, CURRENT_DATE))
            RETURNING *;
        `;
        const values = [
            companyId,
            projectId,
            data.category || null,
            data.amount || 0,
            data.description || null,
            data.expense_date || null
        ];
        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    findAll: async (companyId, projectId) => {
        const query = `
            SELECT * FROM project_expenses 
            WHERE company_id = $1 AND project_id = $2
            ORDER BY expense_date DESC, created_at DESC;
        `;
        const { rows } = await pool.query(query, [companyId, projectId]);
        return rows;
    },

    findById: async (companyId, projectId, expenseId) => {
        const query = `
            SELECT * FROM project_expenses 
            WHERE company_id = $1 AND project_id = $2 AND id = $3
            LIMIT 1;
        `;
        const { rows } = await pool.query(query, [companyId, projectId, expenseId]);
        return rows[0];
    },

    update: async (companyId, projectId, expenseId, data) => {
        const query = `
            UPDATE project_expenses SET
                category = COALESCE($4, category),
                amount = COALESCE($5, amount),
                description = COALESCE($6, description),
                expense_date = COALESCE($7, expense_date),
                updated_at = NOW()
            WHERE company_id = $1 AND project_id = $2 AND id = $3
            RETURNING *;
        `;
        const values = [
            companyId,
            projectId,
            expenseId,
            data.category,
            data.amount,
            data.description,
            data.expense_date
        ];
        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    remove: async (companyId, projectId, expenseId) => {
        const query = `
            DELETE FROM project_expenses 
            WHERE company_id = $1 AND project_id = $2 AND id = $3
        `;
        const { rowCount } = await pool.query(query, [companyId, projectId, expenseId]);
        return rowCount > 0;
    }
};

export default ExpenseModel;
