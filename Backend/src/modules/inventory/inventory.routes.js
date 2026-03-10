import { Router } from 'express';
import RawMaterial from "./raw material/rawMaterial.route.js";
import RawMaterialMovement from "./rawMaterialMovement/rawMaterialMovement.route.js";
import Asset from "./fixedAsset/assets.routes.js";
import Suppliers from './suppliers/suppliers.route.js';
import ToolsRoutes from './tools/tools.routes.js';
import auth from '../../middleware/auth.middleware.js';
import { authenticateJWT } from '../../middleware/jwt.middleware.js';
import { requestCounter } from '../../middleware/requestCounter.middleware.js';
import { CheckCompanyStatus, CheckModuleAccess } from '../../middleware/checkTierLimit.middleware.js';
import Maintenance from './maintenance/maintenance.route.js';
import permission from '../../middleware/permission.middleware.js';
import Catagories from './Categories/main.route.js';
import FinishedProduct from './Finished Product/finishedProduct.route.js';
import AiCoo from './ai_coo/ai_coo.routes.js';
import Valuation from './inventoryValuation.route.js';



const r = Router();
r.use(CheckCompanyStatus, requestCounter);

//------ Raw-Material -------
r.use('/raw-materials', CheckModuleAccess('inventory', 'raw_materials'), RawMaterial);
r.use('/raw-material-movements', CheckModuleAccess('inventory', 'movements'), RawMaterialMovement);
//------ Fixed-Assets -------
r.use('/fixed-assets', CheckModuleAccess('inventory', 'fixed_assets'), Asset);
//------ Suppliers -------
r.use('/suppliers', CheckModuleAccess('inventory', 'suppliers'), Suppliers);
//------ Tools & Machinery -------
r.use('/tools-machinery', CheckModuleAccess('inventory', 'tools'), ToolsRoutes);
r.use("/categories", CheckModuleAccess('inventory', 'categories'), Catagories);

r.use('/maintenance', CheckModuleAccess('inventory', 'maintenance'), Maintenance);
r.use('/finished-products', CheckModuleAccess('inventory', 'finished_products'), FinishedProduct);
r.use('/coo', CheckModuleAccess('inventory', 'coo'), AiCoo);
r.use('/valuation', CheckModuleAccess('inventory', 'valuation'), Valuation);


export default r;