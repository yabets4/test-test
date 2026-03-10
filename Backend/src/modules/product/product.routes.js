import { Router } from 'express';
import { requestCounter } from '../../middleware/requestCounter.middleware.js';
import { CheckCompanyStatus, CheckModuleAccess } from '../../middleware/checkTierLimit.middleware.js';

import ProductRoutes from './product/product.routes.js';
import DesignRoutes from './design/design.routes.js';
import BOMRoutes from './bom/bom.routes.js';
import CostingRoutes from './costing/costing.routes.js';
import AdvancedRoutes from './advanced/advanced.routes.js';

const r = Router();
r.use(CheckCompanyStatus, requestCounter);
//------ Product Routes -------
r.use('/products', CheckModuleAccess('product', 'product'), ProductRoutes);
//------ Design Routes -------
r.use('/designs', CheckModuleAccess('product', 'design'), DesignRoutes);
//------ BOM Routes -------
r.use('/boms', CheckModuleAccess('product', 'bom'), BOMRoutes);
r.use('/costing', CheckModuleAccess('product', 'costing'), CostingRoutes);
r.use('/advanced', CheckModuleAccess('product', 'advanced'), AdvancedRoutes);

export default r;