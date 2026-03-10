import Joi from 'joi';

export const createBudgetSchema = Joi.object({
    budget_id: Joi.string().allow(null),
    name: Joi.string().required(),
    period: Joi.string().allow('', null),
    start_date: Joi.date().iso().allow(null),
    end_date: Joi.date().iso().allow(null), // Relaxed for period-based budgets
    status: Joi.string().valid('Draft', 'Posted', 'Archived').default('Draft'),
    total_amount: Joi.number().min(0).default(0),

    lines: Joi.array().items(
        Joi.object({
            account_id: Joi.string().allow(null, ''), // Allow arbitrary categories without GL account link
            description: Joi.string().allow('', null),
            amount: Joi.number().min(0).required()
        })
    ).optional()
});

export const updateBudgetSchema = Joi.object({
    name: Joi.string(),
    start_date: Joi.date().iso(),
    end_date: Joi.date().iso().min(Joi.ref('start_date')),
    status: Joi.string().valid('Draft', 'Posted', 'Archived'),
    total_amount: Joi.number().min(0),
    lines: Joi.array().items(
        Joi.object({
            budget_line_id: Joi.string().optional(),
            account_id: Joi.string().required(),
            description: Joi.string().allow('', null),
            amount: Joi.number().min(0).required()
        })
    ).optional()
});
