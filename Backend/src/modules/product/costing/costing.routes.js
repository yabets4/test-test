import { Router } from 'express';
import CostingController from './costing.controller.js';
import PricingController from './pricing.controller.js';

import permission from '../../../middleware/permission.middleware.js';

const r = Router();

const canRead = permission(['product.costing.read.all', 'product.read.all']);
const canCreate = permission(['product.costing.create', 'product.create']);
const canUpdate = permission(['product.costing.update', 'product.update']);
const canDelete = permission(['product.costing.delete', 'product.delete']);

r.get('/', canRead, CostingController.listRules);
r.get('/:id', canRead, CostingController.getRule);
r.post('/', canCreate, CostingController.createRule);
r.put('/:id', canUpdate, CostingController.updateRule);
r.delete('/:id', canDelete, CostingController.deleteRule);

// Margin Rules
r.get('/margin-rules', canRead, PricingController.listMarginRules);
r.post('/margin-rules', canCreate, PricingController.createMarginRule);
r.put('/margin-rules/:ruleId', canUpdate, PricingController.updateMarginRule);
r.delete('/margin-rules/:ruleId', canDelete, PricingController.deleteMarginRule);

// Margin Audits
r.get('/margin-audits/:quoteId', canRead, PricingController.listQuoteAudits);

export default r;
