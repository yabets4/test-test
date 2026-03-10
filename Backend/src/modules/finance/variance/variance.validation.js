import Joi from 'joi';

export const analyzeVarianceSchema = Joi.object({
    startDate: Joi.date().iso().required(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')).required(),
    budgetId: Joi.string().optional().allow(null), // Optional if we auto-select budget by date
    threshold_percentage: Joi.number().min(0).max(100).default(5)
});
