import { Router } from 'express';
import { authenticateJWT } from '../../middleware/jwt.middleware.js';
import { uploadLeadAttachment } from '../../middleware/multer.middleware.js';
import { CheckCompanyStatus, CheckModuleAccess } from '../../middleware/checkTierLimit.middleware.js';
import { requestCounter } from '../../middleware/requestCounter.middleware.js';

// Controllers
import * as Controller from './customerPortal.controller.js';
import { AuthController } from './auth/auth.controller.js';
import { CatalogController } from './catalog/catalog.controller.js';
import { PortalOrderController } from './orders/portalOrder.controller.js';

const r = Router();

// --- Public Routes ---
r.post('/auth/login', AuthController.login);
r.post('/auth/register', AuthController.register);

// --- Protected Routes ---
r.use(authenticateJWT, CheckCompanyStatus, requestCounter);

// Catalog / Products
r.get('/products', CheckModuleAccess('customerPortal', 'orders'), CatalogController.getProducts);
r.get('/products/:id', CheckModuleAccess('customerPortal', 'orders'), CatalogController.getProductById);

// Orders (E-Commerce)
r.post('/orders', CheckModuleAccess('customerPortal', 'orders'), PortalOrderController.createOrder);
r.get('/orders', CheckModuleAccess('customerPortal', 'orders'), PortalOrderController.getHistory);

// Misc / Legacy
r.get('/company', Controller.getCompanyInfo);
r.get('/profile', Controller.getProfile);
r.post('/quotes', CheckModuleAccess('customerPortal', 'orders'), uploadLeadAttachment.array('attachments'), Controller.createQuoteRequest);

export default r;
