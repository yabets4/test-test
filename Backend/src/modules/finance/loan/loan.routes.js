import { Router } from 'express';
import {
  listLoans,
  createLoan,
  getLoanSchedule,
  listLiabilities,
  createLiability,
  markLiabilityPaid,
} from './loan.controller.js';

import permission from '../../../middleware/permission.middleware.js';

const r = Router();

const canRead = permission(['finance.loans.read.all', 'finance.read.all']);
const canCreate = permission(['finance.loans.create', 'finance.create']);
const canUpdate = permission(['finance.loans.update', 'finance.update']);

import validate from '../../../middleware/validate.middleware.js';
import { createLoanSchema, createLiabilitySchema } from './loan.validation.js';

r.get('/', canRead, listLoans);
r.post('/', canCreate, validate(createLoanSchema), createLoan);
r.get('/:id/schedule', canRead, getLoanSchedule);

// liabilities
r.get('/liabilities', canRead, listLiabilities);
r.post('/liabilities', canCreate, validate(createLiabilitySchema), createLiability);
r.post('/liabilities/:id/mark-paid', canUpdate, markLiabilityPaid); // assuming no body, just id action

export default r;
