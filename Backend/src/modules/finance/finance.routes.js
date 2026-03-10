import { Router } from 'express';
import auth from '../../middleware/auth.middleware.js';
import { authenticateJWT } from '../../middleware/jwt.middleware.js';
import { requestCounter } from '../../middleware/requestCounter.middleware.js';
import { CheckCompanyStatus, CheckModuleAccess } from '../../middleware/checkTierLimit.middleware.js';
import FixedaAsset from './fixedAsset/assets.routes.js';
import CoaRoutes from './coa/coa.routes.js';
import JournalRoutes from './journal/journal.routes.js';
import ApRoutes from './ap/ap.routes.js';
import CurrencyRoutes from './currency/currency.routes.js';
import ArRoutes from './ar/ar.routes.js';
import BudgetRoutes from './budget/budget.routes.js';
import ReportRoutes from './reports/report.routes.js';
import ForecastingRoutes from './forecasting/forecasting.routes.js';
import VarianceRoutes from './variance/variance.routes.js';
import LoanRoutes from './loan/loan.routes.js';
import PayrollRoutes from './payroll/payroll.routes.js';
import TaxRoutes from './tax/tax.routes.js';
import FinancialPeriodRoutes from './financial_period/financial_period.routes.js';
import MappingRoutes from './journal/mapping.routes.js';
import ReconciliationRoutes from './reconciliation/reconciliation.routes.js';
import PycoLedgerRoutes from './reports/pyco_ledger.routes.js';

const r = Router();
r.use(CheckCompanyStatus, requestCounter);

r.use('/assets', CheckModuleAccess('finance', 'fixed_asset_fin'), FixedaAsset);
r.use('/coa', CheckModuleAccess('finance', 'coa'), CoaRoutes);
r.use('/journal', CheckModuleAccess('finance', 'journal'), JournalRoutes);
r.use('/mappings', CheckModuleAccess('finance', 'journal'), MappingRoutes);
r.use('/ap', CheckModuleAccess('finance', 'ap'), ApRoutes);
r.use('/currency', CheckModuleAccess('finance', 'currency'), CurrencyRoutes);
r.use('/ar', CheckModuleAccess('finance', 'ar'), ArRoutes);
r.use('/budget', CheckModuleAccess('finance', 'budget'), BudgetRoutes);
r.use('/reports', CheckModuleAccess('finance', 'reports'), ReportRoutes);
r.use('/forecasting', CheckModuleAccess('finance', 'forecasting'), ForecastingRoutes);
r.use('/variance', CheckModuleAccess('finance', 'variance'), VarianceRoutes);
r.use('/loan', CheckModuleAccess('finance', 'loan'), LoanRoutes);
r.use('/payroll', CheckModuleAccess('finance', 'payroll'), PayrollRoutes);
r.use('/tax', CheckModuleAccess('finance', 'tax'), TaxRoutes);
r.use('/periods', CheckModuleAccess('finance', 'periods'), FinancialPeriodRoutes);
r.use('/reconciliation', CheckModuleAccess('finance', 'reconciliation'), ReconciliationRoutes);

// AI CFO Intelligence
r.use('/pyco-ledger', CheckModuleAccess('finance', 'reports'), PycoLedgerRoutes);

export default r;
