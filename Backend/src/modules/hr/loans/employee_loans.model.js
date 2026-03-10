import pool from '../../../loaders/db.loader.js';

const LoanModel = {
    async requestLoan(companyId, employeeId, payload) {
        const res = await pool.query(
            `INSERT INTO employee_loans 
       (company_id, employee_id, principal_amount, original_principal, interest_rate, repayment_method, installment_amount, remaining_balance, repayment_policy, start_date, end_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'pending')
       RETURNING *`,
            [
                companyId, employeeId,
                payload.principal_amount, payload.principal_amount,
                payload.interest_rate || 0,
                payload.repayment_method || 'fixed_installment',
                payload.installment_amount,
                payload.principal_amount, // remaining = original initially
                payload.repayment_policy || 'defer_if_insufficient',
                payload.start_date, payload.end_date || null
            ]
        );
        return res.rows[0];
    },

    async approveLoan(companyId, loanId) {
        // Requires transaction and potentially finance sync depending on how funds are disbursed
        const res = await pool.query(
            `UPDATE employee_loans SET status = 'active', updated_at = NOW()
       WHERE company_id = $1 AND id = $2 AND status = 'pending' RETURNING *`,
            [companyId, loanId]
        );
        return res.rows[0];
    },

    async rejectLoan(companyId, loanId) {
        const res = await pool.query(
            `UPDATE employee_loans SET status = 'closed', updated_at = NOW()
       WHERE company_id = $1 AND id = $2 AND status = 'pending' RETURNING *`,
            [companyId, loanId]
        );
        return res.rows[0];
    },

    async getLoansByEmployee(companyId, employeeId) {
        const res = await pool.query(
            `SELECT * FROM employee_loans WHERE company_id = $1 AND employee_id = $2 ORDER BY created_at DESC`,
            [companyId, employeeId]
        );
        return res.rows;
    },

    async getAllLoans(companyId, status = null) {
        let q = `SELECT l.*, e.name as employee_name FROM employee_loans l JOIN employees e ON l.employee_id = e.employee_id AND l.company_id = e.company_id WHERE l.company_id = $1`;
        const params = [companyId];
        if (status) {
            params.push(status);
            q += ` AND l.status = $2`;
        }
        q += ` ORDER BY l.created_at DESC`;
        const res = await pool.query(q, params);
        return res.rows;
    },

    async getInstallments(loanId) {
        const res = await pool.query(`SELECT * FROM employee_loan_installments WHERE loan_id = $1 ORDER BY paid_at DESC`, [loanId]);
        return res.rows;
    }
};

export default LoanModel;
