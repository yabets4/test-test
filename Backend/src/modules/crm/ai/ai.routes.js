import { Router } from 'express';
import { AIController } from './ai.controller.js';

const r = Router();

r.get('/morning-brief', AIController.getMorningBrief);
r.get('/lead-intelligence/:lead_id', AIController.getLeadIntelligence);
r.get('/profit-strategy/:quote_id', AIController.getProfitStrategy);
r.get('/actions', AIController.getActions);
r.post('/actions/refresh', AIController.refreshActions);
r.post('/actions/:id/complete', AIController.completeAction);
r.post('/actions/:id/dismiss', AIController.dismissAction);

export default r;
