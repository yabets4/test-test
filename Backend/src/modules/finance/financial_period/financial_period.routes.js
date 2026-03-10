import { Router } from 'express';
import FinancialPeriodController from './financial_period.controller.js';

import permission from '../../../middleware/permission.middleware.js';

const r = Router();

const canRead = permission(['finance.periods.read.all', 'finance.read.all']);
const canCreate = permission(['finance.periods.create', 'finance.create']);
const canUpdate = permission(['finance.periods.update', 'finance.update']);

import validate from '../../../middleware/validate.middleware.js';
import { createPeriodSchema, updatePeriodSchema } from './financial_period.validation.js';

// List all
r.get('/', canRead, FinancialPeriodController.getPeriods);

// Create next period
r.post('/', canCreate, validate(createPeriodSchema), FinancialPeriodController.createPeriod);

// Open/Close
// Likely only need ID or minimal body checks. Open/Close might not have body.
// If they do, use schema. For now, assume id param only or minimal.
r.post('/:id/open', canUpdate, FinancialPeriodController.openPeriod);
r.post('/:id/close', canUpdate, FinancialPeriodController.closePeriod);

// Settings
r.get('/settings', canRead, FinancialPeriodController.getFiscalSettings);
// Assuming fiscal settings might need schema, but wasn't in my initial pass. 
r.post('/settings', canUpdate, FinancialPeriodController.saveFiscalSettings);

export default r;
