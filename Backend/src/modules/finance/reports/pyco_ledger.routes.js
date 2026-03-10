import { Router } from 'express';
import PycoLedgerController from './pyco_ledger.controller.js';

const r = Router();

// PycoLedger AI feature routes
r.get('/context', PycoLedgerController.getLedgerContext);
r.post('/report', PycoLedgerController.getFinancialReport);
r.get('/strategic-advice', PycoLedgerController.getStrategicAdvice);
r.get('/risk-analysis', PycoLedgerController.getRiskAnalysis);

export default r;
