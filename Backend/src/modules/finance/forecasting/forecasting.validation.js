import Joi from 'joi';

export const generateForecastSchema = Joi.object({
    periods: Joi.number().min(1).max(20).required(),
    revenue_growth_rate: Joi.number().min(-1).max(20).required(), // Allow negative growth
    cogs_pct: Joi.number().min(0).max(1).required(),
    opex_growth_rate: Joi.number().min(-1).max(20).required(),
    collections_days: Joi.number().min(0).required(),
    payment_days: Joi.number().min(0).required(),
    baseYear: Joi.number().integer().optional()
});
