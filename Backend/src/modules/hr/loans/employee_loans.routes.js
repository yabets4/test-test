import express from 'express';
import { requestLoan, approveLoan, rejectLoan, getEmployeeLoans, getAllLoans, getInstallments } from './employee_loans.controller.js';

const router = express.Router();


router.post('/employee/:employeeId/request', requestLoan);
router.get('/employee/:employeeId', getEmployeeLoans);
router.post('/:loanId/approve', approveLoan);
router.post('/:loanId/reject', rejectLoan);
router.get('/:id/installments', getInstallments);
router.get('/all', getAllLoans);

export default router;
