import { Router } from 'express';
import { getReconciliationData, matchTransaction, createAdjustment } from './reconciliation.controller.js';
import permission from '../../../middleware/permission.middleware.js';
import validate from '../../../middleware/validate.middleware.js';
import { matchTransactionSchema, adjustTransactionSchema } from './reconciliation.validation.js';

const r = Router();

const canRead = permission(['finance.reconciliation.read', 'finance.read.all']);
const canManage = permission(['finance.reconciliation.manage', 'finance.manage']);

r.get('/', canRead, getReconciliationData);
r.post('/match', canManage, validate(matchTransactionSchema), matchTransaction);
r.post('/adjust', canManage, validate(adjustTransactionSchema), createAdjustment);

export default r;
