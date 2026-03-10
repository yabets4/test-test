import { Router } from 'express';
import ctrl from './procurement.controller.js';
import auth from '../../middleware/auth.middleware.js';
import tenant from '../../middleware/tenant.middleware.js';
import permission from '../../middleware/permission.middleware.js';
import validate from '../../middleware/validate.middleware.js';
import { createPOSchema, updatePOSchema } from './procurement.validation.js';

import { CheckCompanyStatus, CheckModuleAccess } from '../../middleware/checkTierLimit.middleware.js';
import { requestCounter } from '../../middleware/requestCounter.middleware.js';

const r = Router(); r.use(auth(true), tenant, CheckCompanyStatus, requestCounter);
r.get('/', CheckModuleAccess('procurement', 'purchase_orders'), permission('procurement_read'), ctrl.list);
r.get('/:id', CheckModuleAccess('procurement', 'purchase_orders'), permission('procurement_read'), ctrl.get);
r.post('/', CheckModuleAccess('procurement', 'purchase_orders'), permission('procurement_write'), validate(createPOSchema), ctrl.create);
r.put('/:id', CheckModuleAccess('procurement', 'purchase_orders'), permission('procurement_write'), validate(updatePOSchema), ctrl.update);
r.patch('/:id', CheckModuleAccess('procurement', 'purchase_orders'), permission('procurement_write'), validate(updatePOSchema), ctrl.update);
r.delete('/:id', CheckModuleAccess('procurement', 'purchase_orders'), permission('procurement_delete'), ctrl.remove);
export default r;
