import { Router } from 'express';
import auth from '../../middleware/auth.middleware.js';
import permission from '../../middleware/permission.middleware.js';
import cntrl from './monitoring/monitoring.controller.js'
import SystemAdminController from './systemAdmin.controller.js';
import MainController from './main/main.controller.js';
import companyProfile from './companyProfile/companyProfile.routes.js';
import DataMigration from './dataMigration/dataMigration.controller.js';
import CompanyController from './company/company.controller.js';
import PricingTier from './pricingTier/pricingTier.route.js';
import PricingFeatureController from './pricingFeature/pricingFeature.controller.js';
import PricingPlan from './pricingPlan/pricingPlan.routes.js';
import adminRoutes from './adminUser/adminUser.routes.js'
import UsageMetrics from './usageMetrics/usageMetrics.route.js'
import Location from './locations/locations.routes.js'
import Payment from './payments/payments.routes.js'
import BillingController from './billing/tenantInvoice.controller.js';
import { uploadCompanyProfile } from '../../middleware/multer.middleware.js';
import Joi from 'joi';
import validate from '../../middleware/validate.middleware.js';

// --- Joi Schemas for System Admin ---

const onboardCompanySchema = Joi.object({
  company_name: Joi.string().required(),
  legal_name: Joi.string().allow('', null),
  registration_number: Joi.string().allow('', null),
  physical_address: Joi.string().allow('', null),
  default_currency: Joi.string().allow('', null),
  industry: Joi.string().allow('', null),
  business_model: Joi.string().allow('', null),
  pricing_tier: Joi.string().allow('', null),

  // Owner
  owner_name: Joi.string().required(),
  owner_email: Joi.string().email().required(),
  owner_phone: Joi.string().allow('', null),
  owner_password: Joi.string().min(8).required(),

  // Sub-admin
  sub_admin_name: Joi.string().allow('', null),
  sub_admin_email: Joi.string().email().allow('', null),
  sub_admin_phone: Joi.string().allow('', null),
  sub_admin_password: Joi.string().min(8).allow('', null),

  // Billing (optional)
  billing_contact_name: Joi.string().allow('', null),
  billing_email: Joi.string().email().allow('', null),
  billing_address: Joi.string().allow('', null),
  payment_method: Joi.string().allow('', null),
  payment_details: Joi.string().allow('', null),

  // Locations (optional)
  locations: Joi.array().items(Joi.object({
    name: Joi.string().required(),
    address: Joi.string().allow('', null),
    type: Joi.string().allow('', null),
  })).allow(null),

  // Files (handled by multer, Joi validates body string placeholders if any)
  companyLogo: Joi.any(),
  tinDocument: Joi.any(),
  businessLicense: Joi.any(),
  tradeLicense: Joi.any(),
});

const updateCompanySchema = Joi.object({
  company_name: Joi.string(),
  legal_name: Joi.string().allow('', null),
  registration_number: Joi.string().allow('', null),
  physical_address: Joi.string().allow('', null),
  default_currency: Joi.string().allow('', null),
  industry: Joi.string().allow('', null),
  business_model: Joi.string().allow('', null),
  pricing_tier: Joi.string().allow('', null),
  status: Joi.string().valid('Trial', 'Active', 'Suspended', 'Deactivated'),
  subscription_expires_at: Joi.date().allow(null),
});

const r = Router();
r.use(auth(true))

// Dashboard stats
r.get('/dashboard-stats', SystemAdminController.getDashboardStats);

// Multer for files
const cpUpload = uploadCompanyProfile.fields([
  { name: 'companyLogo', maxCount: 1 },
  { name: 'tinDocument', maxCount: 1 },
  { name: 'businessLicense', maxCount: 1 },
  { name: 'tradeLicense', maxCount: 1 },
]);

// --- CRUD Endpoints ---

// Create a company (onboard)
r.post('/company-profiles', cpUpload, validate(onboardCompanySchema), CompanyController.onboard);
r.get('/company-profiles', CompanyController.getAll);
r.get('/company-profiles/:company_id', CompanyController.getOne);
r.get('/company-profiles/:company_id/details', CompanyController.getDetails);
r.put('/company-profiles/:company_id', cpUpload, validate(updateCompanySchema), CompanyController.update);
r.delete('/company-profiles/:company_id', permission('delete_company'), CompanyController.delete);

// CRUD Endpoints for pricing tiers
r.use('/pricing-tiers', PricingTier)

// Full Pricing Plan CRUD
r.use('/', PricingPlan)

// CRUD Endpoints for pricing features
r.post('/pricing-features', permission('create_pricing_feature'), PricingFeatureController.create);
r.get('/pricing-features', permission('read_pricing_feature'), PricingFeatureController.getAll);
r.get('/pricing-features/:feature_id', permission('read_pricing_feature'), PricingFeatureController.getOne);
r.put('/pricing-features/:feature_id', permission('update_pricing_feature'), PricingFeatureController.update);
r.delete('/pricing-features/:feature_id', PricingFeatureController.delete);

//logo
r.get('/logo', MainController.getCompanyLogoByName);
r.post('/logo', MainController.update);

r.get('/system-health', cntrl.getSystemHealth)
r.get('/logs', cntrl.getLogs)
r.get('/security/events', cntrl.getSecurityEvents)
r.get('/security/stats', cntrl.getSecurityStats)
r.get('/security/insights', cntrl.getSecurityInsights)
r.post('/security/request-audit', cntrl.requestFullAudit)

//
r.get('/backups', DataMigration.listBackups);
r.get('/backups/:id/download', DataMigration.downloadBackup);
r.post('/backups', DataMigration.createBackup);
r.post('/export', DataMigration.exportCompanyData);

r.use('/', adminRoutes)
r.use('/companyProfile', companyProfile)
r.use('/usage', UsageMetrics)
r.use('/payments', Payment)
r.use('/location', Location)
r.get('/billing/invoices', BillingController.listAllInvoices);
r.get('/billing/invoices/:companyId', BillingController.getCompanyInvoices);
r.put('/billing/invoices/:id/status', BillingController.updateStatus);
r.post('/billing/invoices/:id/refund', BillingController.issueRefund);
r.post('/login-as/:company_id', SystemAdminController.loginAsTenant);

export default r;
