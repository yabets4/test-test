import Joi from 'joi';

export const createTaxSchema = Joi.object({
    rates: Joi.array().items(
        Joi.object({
            id: Joi.string().optional(),
            name: Joi.string().required(),
            rate: Joi.number().min(0).max(100).required(),
            regions: Joi.string().allow('', null),
            effectiveDate: Joi.date().iso().allow('', null),
            status: Joi.string().valid('Active', 'Inactive').default('Active')
        })
    ).required(),
    exemptions: Joi.number().min(0).default(0)
});

export const updateTaxSchema = Joi.object({
    // kept for reference or future use, though PUT /settings uses createTaxSchema
    tax_name: Joi.string(),
    rate: Joi.number().min(0).max(100),
    is_compound: Joi.boolean(),
    status: Joi.string().valid('Active', 'Inactive')
});
