import { Router } from 'express';
import controller from './aiConfig.controller.js';

const r = Router();

r.get('/', controller.getAiConfig);
r.put('/', controller.updateAiConfig);

export default r;
