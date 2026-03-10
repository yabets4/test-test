import { Router } from 'express';
import * as MappingController from './mapping.controller.js';

const r = Router();

r.get('/', MappingController.getMappings);
r.post('/', MappingController.createMapping);
r.delete('/:eventType', MappingController.removeMapping);

export default r;
