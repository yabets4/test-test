import Joi from 'joi';

export const createCurrencySchema = Joi.object({
    code: Joi.string().length(3).uppercase().required(),
    name: Joi.string().required(),
    symbol: Joi.string().required(),
    is_base_currency: Joi.boolean().default(false),
    decimal_places: Joi.number().integer().min(0).max(4).default(2)
});

export const updateRateSchema = Joi.object({
    rate: Joi.number().positive().required(),
    rate_date: Joi.date().iso().default(() => new Date())
});
