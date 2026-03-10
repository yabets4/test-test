import { ok, created, badRequest, internal } from '../../../utils/apiResponse.js';
import LoanService from './employee_loans.service.js';

export async function requestLoan(req, res) {
    try {
        const { companyID } = req.auth;
        const { employeeId } = req.params;
        const loan = await LoanService.requestLoan(companyID, employeeId, req.body);
        return created(res, loan);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function approveLoan(req, res) {
    try {
        const { companyID } = req.auth;
        const { loanId } = req.params;
        const loan = await LoanService.approveLoan(companyID, loanId);
        return ok(res, loan);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function rejectLoan(req, res) {
    try {
        const { companyID } = req.auth;
        const { loanId } = req.params;
        const loan = await LoanService.rejectLoan(companyID, loanId);
        return ok(res, loan);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function getEmployeeLoans(req, res) {
    try {
        const { companyID } = req.auth;
        const { employeeId } = req.params;
        const loans = await LoanService.getEmployeeLoans(companyID, employeeId);
        return ok(res, loans);
    } catch (err) {
        return internal(res, err.message);
    }
}

export async function getAllLoans(req, res) {
    try {
        const { companyID } = req.auth;
        const { status } = req.query;
        const loans = await LoanService.getAllLoans(companyID, status);
        return ok(res, loans);
    } catch (err) {
        return internal(res, err.message);
    }
}

export async function getInstallments(req, res) {
    try {
        const { id: loanId } = req.params;
        const installments = await LoanService.getInstallments(loanId);
        return ok(res, installments);
    } catch (err) {
        return internal(res, err.message);
    }
}

export default { requestLoan, approveLoan, rejectLoan, getEmployeeLoans, getAllLoans, getInstallments };
