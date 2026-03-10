import { Router } from 'express';
import { CheckModuleAccess } from '../../middleware/checkTierLimit.middleware.js';
import auth from '../../middleware/ecommerce/commerce.auth.middleware.js';

// Controllers
import { AuthController } from './auth/auth.controller.js';
import { CatalogController } from './catalog/catalog.controller.js';
import { CartController } from './cart/cart.controller.js';
import { CheckoutController } from './checkout/checkout.controller.js';
import { EcommerceConfigController } from './config/ecommerce_config.controller.js';
import * as LegacyController from './ecommerce.controller.js';

const r = Router();

// --- Public Routes ---
r.post('/auth/login', AuthController.login);
r.post('/auth/register', AuthController.register);

// Store Config (Public branding & Shop list)
r.get('/config', EcommerceConfigController.getPublicConfig);
r.get('/config/list', EcommerceConfigController.listPublicShops);

// Catalog / Products (Publicly browsable) - auth optional
r.get('/products', auth(false), CatalogController.getProducts);
r.get('/products/:id', auth(false), CatalogController.getProductById);

// --- Protected Routes (Requires Customer Auth) ---
r.use(auth(true));

// Cart (Opportunity Items)
r.get('/cart', CartController.getCart);
r.post('/cart', CartController.addToCart);
r.patch('/cart/:id', CartController.updateQuantity);
r.delete('/cart/:id', CartController.removeFromCart);

// Checkout (Quote -> Order)
r.post('/checkout/quote', CheckoutController.createQuote);
r.post('/checkout/order', CheckoutController.placeOrder);

// Misc / Profile / Quotes
r.get('/company', LegacyController.getCompanyInfo);
r.get('/profile', LegacyController.getProfile);
r.post('/quotes', CheckModuleAccess('customerPortal', 'orders'), LegacyController.createQuoteRequest);

export default r;
