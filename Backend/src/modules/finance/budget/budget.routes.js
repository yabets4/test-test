import { Router } from 'express';
import { CheckTierLimit } from '../../../middleware/checkTierLimit.middleware.js';
import {
  listBudgets,
  getBudget,
  createBudget,
  updateBudget,
  deleteBudget,
  generateForecast,
} from './budget.controller.js';

import permission from '../../../middleware/permission.middleware.js';

const r = Router();

const canRead = permission(['finance.budget.read.all', 'finance.read.all']);
const canCreate = permission(['finance.budget.create', 'finance.create']);
const canUpdate = permission(['finance.budget.update', 'finance.update']);
const canDelete = permission(['finance.budget.delete', 'finance.delete']);

import validate from '../../../middleware/validate.middleware.js';
import { createBudgetSchema, updateBudgetSchema } from './budget.validation.js';
import { generateForecastSchema } from '../forecasting/forecasting.validation.js'; // Cross-module use? Or did I create budget forecast schema?
// Actually budget.routes has "generateForecast" controller. Let's see if I have a local schema or should use the one from forecasting.
// Start with budget schemas.

r.get('/', canRead, listBudgets);
r.get('/:id', canRead, getBudget);
r.post('/', canCreate, validate(createBudgetSchema), CheckTierLimit('budgets'), createBudget);
r.put('/:id', canUpdate, validate(updateBudgetSchema), updateBudget);
r.delete('/:id', canDelete, deleteBudget);

// Forecast/projection endpoint
// If generateForecast controller uses body params like startDate/endDate, we should validate.
// I created src/modules/finance/forecasting/forecasting.validation.js with generateForecastSchema.
// Let's import that if the controller delegates to ForecastingService.
r.post('/forecast', canCreate, validate(generateForecastSchema), generateForecast);

export default r;
