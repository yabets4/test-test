import { Router } from 'express';
import { authenticateJWT } from '../middleware/jwt.middleware.js';
import productRoutes from '../modules/product/product.routes.js';
import crmRoutes from '../modules/crm/crm.routes.js';
import systemAdminRoutes from '../modules/systemAdmin/systemAdmin.routes.js';
import projectRoutes from '../modules/project/project.routes.js';
import inventoryRoutes from '../modules/inventory/inventory.routes.js';
import hrRoutes from '../modules/hr/hr.routes.js';
import financeRoutes from '../modules/finance/finance.routes.js';
import smsRoutes from '../modules/notifications/sms/sms.routes.js';
import telegramRoutes from '../modules/notifications/telegram/telegram.routes.js';
//import procurementRoutes from '../modules/procurement/procurement.routes.js';
//import reportRoutes from '../modules/reports/report.routes.js';
import systemRoutes from '../modules/system/system.routes.js';
import marketingRoutes from '../modules/marketing/marketing.routes.js';
import checkSubscriptionStatus from '../middleware/checkSubscriptionStatus.middleware.js';
import PricingTierController from '../modules/systemAdmin/pricingTier/pricingTier.controller.js';
import PaymentsController from '../modules/systemAdmin/payments/payments.controller.js';
import { uploadPaymentProof } from '../middleware/multer.middleware.js';
import ecommerceConfigRoutes from '../modules/ecommerce/config/ecommerce_config.routes.js';


const r = Router();

// Protect all tenant routes
r.use(authenticateJWT);

// Subscription Renewal Routes (Exempt from subscription check)
r.get('/pricing-tiers', PricingTierController.fetchAll);

r.post('/payments/initiate', PaymentsController.initiatePayment);
r.post('/payments/:id/evidence', uploadPaymentProof.single('file'), PaymentsController.uploadEvidence);

r.use('/sa', systemAdminRoutes);

r.use(checkSubscriptionStatus);

r.use('/ecommerce-config', ecommerceConfigRoutes);
r.use('/products', productRoutes);
r.use('/crm', crmRoutes);
r.use('/system', systemRoutes);
r.use('/projects', projectRoutes);
r.use('/inventory', inventoryRoutes);
r.use('/hr', hrRoutes);
r.use('/finance', financeRoutes);
r.use('/marketing', marketingRoutes);
r.use('/notifications/sms', smsRoutes);
r.use('/notifications/telegram', telegramRoutes);




export default r;
