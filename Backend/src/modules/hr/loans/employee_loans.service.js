import LoanModel from './employee_loans.model.js';

const LoanService = {
    async requestLoan(companyId, employeeId, payload) {
        if (!payload.principal_amount || !payload.installment_amount || !payload.start_date) {
            throw new Error('Principal amount, installment amount, and start date are required.');
        }
        return await LoanModel.requestLoan(companyId, employeeId, payload);
    },

    async approveLoan(companyId, loanId) {
        const loan = await LoanModel.approveLoan(companyId, loanId);
        if (!loan) throw new Error('Loan not found or already processed.');
        // Integrates with Finance TransactionManager if disbursed here
        return loan;
    },

    async rejectLoan(companyId, loanId) {
        const loan = await LoanModel.rejectLoan(companyId, loanId);
        if (!loan) throw new Error('Loan not found or already processed.');
        return loan;
    },

    async getEmployeeLoans(companyId, employeeId) {
        return await LoanModel.getLoansByEmployee(companyId, employeeId);
    },

    async getAllLoans(companyId, status) {
        return await LoanModel.getAllLoans(companyId, status);
    },

    async getInstallments(loanId) {
        return await LoanModel.getInstallments(loanId);
    }
};

export default LoanService;
