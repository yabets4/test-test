import { Router } from 'express';
import { postCompareBudget } from './variance.controller.js';

import permission from '../../../middleware/permission.middleware.js';

import validate from '../../../middleware/validate.middleware.js';
import { analyzeVarianceSchema } from './variance.validation.js';

const r = Router();

const canCreate = permission(['finance.variance.create', 'finance.create']);

r.post('/compare', canCreate, validate(analyzeVarianceSchema), postCompareBudget);

export default r;
