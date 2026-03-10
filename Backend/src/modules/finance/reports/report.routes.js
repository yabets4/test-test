import { Router } from 'express';
import { getIncomeStatement, getBalanceSheet, getCashFlow, postCustomReport, getCustomReportAccounts, getKpiDashboard } from './report.controller.js';

const r = Router();

import validate from '../../../middleware/validate.middleware.js';
import { generateReportSchema } from './reports.validation.js';

// Income Statement
// Usually GET request with query params. Validation middleware checks query too if schema allows.
// Our schema validates report_type, start_date, end_date. 
// If getIncomeStatement extracts from query, we should validate. 
// Assuming validate() handles req.query if schema matches. 
// But generateReportSchema requires report_type='Balance Sheet' etc. 
// For specific endpoints like /income-statement, report_type is implied. 
// So generic schema might fail unless we make specific schemas or allow optional type.
// Better to apply ONLY on custom-report POST which likely takes a body matching the schema.
r.get('/income-statement', getIncomeStatement);

// Balance Sheet
r.get('/balance-sheet', getBalanceSheet);

// Cash Flow
r.get('/cash-flow', getCashFlow);

// Custom report
r.post('/custom-report', validate(generateReportSchema), postCustomReport);
r.get('/custom-report/accounts', getCustomReportAccounts);

// KPI Dashboard
r.get('/kpi-dashboard', getKpiDashboard);

export default r;
