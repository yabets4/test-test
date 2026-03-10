import { Router } from 'express';
import { postRunForecast } from './forecasting.controller.js';

import permission from '../../../middleware/permission.middleware.js';

import validate from '../../../middleware/validate.middleware.js';
import { generateForecastSchema } from './forecasting.validation.js';

const r = Router();

const canCreate = permission(['finance.forecasting.create', 'finance.create']);

r.post('/run', canCreate, validate(generateForecastSchema), postRunForecast);

export default r;
