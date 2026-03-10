import { Router } from 'express';
import * as AiCooController from './ai_coo.controller.js';

const router = Router();

router.get('/stats', AiCooController.getDashboardStats);
router.get('/recommendations', AiCooController.getRecommendations);
router.post('/refresh', AiCooController.refreshCooRecommendations);
router.put('/resolve/:id', AiCooController.resolveRecommendation);

export default router;
