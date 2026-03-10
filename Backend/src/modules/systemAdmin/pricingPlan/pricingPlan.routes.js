import { Router } from 'express';
import PricingPlanController from './pricingPlan.controller.js';
import permission from '../../../middleware/permission.middleware.js';
import Joi from 'joi';
import validate from '../../../middleware/validate.middleware.js';

const pricingPlanSchema = Joi.object({
    tier: Joi.object({
        name: Joi.string().required(),
        description: Joi.string().allow('', null),
        price: Joi.number().min(0).required(),
        billing_cycle: Joi.string().valid('monthly', 'yearly', 'once').default('monthly'),
        included_users: Joi.number().integer().min(1).default(1),
        is_active: Joi.boolean().default(true),
    }).required(),
    features: Joi.array().items(Joi.object({
        feature_id: Joi.string().optional(),
        name: Joi.string().required(),
        code: Joi.string().required(),
        description: Joi.string().allow('', null),
        is_active: Joi.boolean().default(true),
        // Limit-related fields if any
        limit_value: Joi.number().integer().allow(null),
        limit_unit: Joi.string().allow('', null),
    })).default([]),
});

const r = Router();

r.post('/pricing-plans', permission('create_pricing_plan'), validate(pricingPlanSchema), PricingPlanController.createFullPlan);
r.get('/pricing-plans', permission('read_pricing_plan'), PricingPlanController.getAllFullPlans);
r.get('/pricing-plans/:tier_id', permission('read_pricing_plan'), PricingPlanController.getFullPlanById);
r.put('/pricing-plans/:tier_id', permission('update_pricing_plan'), validate(pricingPlanSchema), PricingPlanController.updateFullPlan);
r.delete('/pricing-plans/:tier_id', permission('delete_pricing_plan'), PricingPlanController.deleteFullPlan);

export default r
