import { Router } from 'express';
import {
  getCompensation,
  upsertCompensation,
  previewPayrollCalculation,
  processPayroll,
  listPayrollRuns,
  getPayrollRun,
  listPayslips,
  getPayslip,
} from './payroll.controller.js';

import permission from '../../../middleware/permission.middleware.js';

const r = Router();

const canRead = permission(['hr.payroll.read.all', 'hr.payroll.read.own_only']);
const canManage = permission(['hr.payroll.create', 'hr.payroll.update', 'hr.create', 'hr.update']);

r.get('/compensation/:employeeId', canRead, getCompensation);
r.put('/compensation/:employeeId', canManage, upsertCompensation);

r.get('/preview', canManage, previewPayrollCalculation);
r.post('/process', canManage, processPayroll);

r.get('/runs', canRead, listPayrollRuns);
r.get('/runs/:id', canRead, getPayrollRun);

r.get('/payslips', canRead, listPayslips);
r.get('/payslips/:id', canRead, getPayslip);

// AI Prescriptions
r.get('/ai/fair', canManage, (req, res, next) => {
  import('../ai/pyco.hr.service.js').then(({ PycoHRService }) => {
    const pyco = new PycoHRService(req.auth.companyID);
    return pyco.runPycoFair();
  }).then(report => res.json({ success: true, data: report })).catch(next);
});

export default r;
