import Joi from 'joi';

export const createPeriodSchema = Joi.object({
    period_name: Joi.string().optional(),
    start_date: Joi.date().iso().optional(),
    end_date: Joi.date().iso().min(Joi.ref('start_date')).optional(),
    status: Joi.string().valid('Future', 'Open', 'Closed').default('Future')
});

export const updatePeriodSchema = Joi.object({
    period_name: Joi.string(),
    status: Joi.string().valid('Future', 'Open', 'Closed'),
    closing_date: Joi.date().iso().allow(null),
    closed_by: Joi.string().allow(null)
});
