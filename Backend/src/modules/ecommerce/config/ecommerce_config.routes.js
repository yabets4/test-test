import { Router } from 'express';
import { EcommerceConfigController } from './ecommerce_config.controller.js';

const r = Router();

r.get('/', EcommerceConfigController.getConfig);
r.post('/', EcommerceConfigController.updateConfig);

export default r;
