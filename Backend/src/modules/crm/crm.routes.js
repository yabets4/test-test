import { Router } from 'express';
import Leads from './lead/lead.routes.js'
import customer from './customer/customers.routes.js'
import Quote from './quote/quote.routes.js'
import Order from './order/order.routes.js'
import Report from './report/report.route.js'
import Location from './locations/locations.routes.js'
import adsRoutes from './lead/ads/ads.routes.js'
import { requestCounter } from '../../middleware/requestCounter.middleware.js';
import { CheckCompanyStatus, CheckModuleAccess } from '../../middleware/checkTierLimit.middleware.js';
import Opportunity from './opportunity/opportunity.routes.js';
import Communication from './communication/communication.routes.js';
import Terms from './terms/terms.routes.js';

import marketingRoutes from './marketing/marketing.routes.js';
import aiRoutes from './ai/ai.routes.js';

const r = Router();
r.use(CheckCompanyStatus, requestCounter);

// Sub-module protection
r.use('/ai', aiRoutes);
r.use('/orders', CheckModuleAccess('crm', 'orders'), Order);
r.use('/customers', CheckModuleAccess('crm', 'customers'), customer);
r.use('/locations', CheckModuleAccess('crm', 'locations'), Location);
r.use('/quote', CheckModuleAccess('crm', 'quotes'), Quote);
r.use('/reports', CheckModuleAccess('crm', 'report'), Report);
r.use('/opportunities', CheckModuleAccess('crm', 'opportunities'), Opportunity);
r.use('/communications', Communication);
r.use('/terms', Terms);

// leads
r.use('/leads', CheckModuleAccess('crm', 'leads'), Leads);
r.use('/ads', CheckModuleAccess('crm', 'ads'), adsRoutes);
r.use('/marketing', CheckModuleAccess('crm', 'marketing'), marketingRoutes);

export default r;
