import Joi from 'joi';

const opportunitySchema = {
    title: Joi.string().required(),
    customer_id: Joi.string().allow(null, ''),
    lead_id: Joi.string().allow(null, ''),
    assigned_to: Joi.string().allow(null, ''),
    service_requested: Joi.string().allow(null, ''),
    expected_close_date: Joi.date().iso().allow(null, ''),
    notes: Joi.string().allow(null, ''),
    items: Joi.array().items(Joi.object()).allow(null),
    status: Joi.string().allow(null, ''),
    probability: Joi.number().min(0).max(100).allow(null, ''),
    expected_revenue: Joi.number().min(0).allow(null, '')
};

export const createOpportunitySchema = Joi.object(opportunitySchema).or('customer_id', 'lead_id');

export const updateOpportunitySchema = Joi.object({
    ...opportunitySchema,
    title: Joi.string(),
    assigned_to: Joi.string().allow(null, '')
}).min(1);
