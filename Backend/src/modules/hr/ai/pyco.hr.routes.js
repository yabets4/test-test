import express from 'express';
import { PycoHRController } from './pyco.hr.controller.js';

const router = express.Router();

// Orchestrator - Master Audit
router.post('/audit', PycoHRController.masterAudit);

// Specialized Agents
router.get('/align', PycoHRController.orgAlign);
router.post('/fit', PycoHRController.hireFit);
router.get('/risk', PycoHRController.riskGuard);

/**
 * Placeholder for other agents
 * GET /hr/ai/boost
 * GET /hr/ai/onboarding
 * GET /hr/ai/fair (Compensation)
 */

export default router;
