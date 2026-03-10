import Joi from 'joi';

const leadSchema = {
    lead_type: Joi.string().valid('Individual', 'Company').required(),
    name: Joi.string().required(),
    primary_phone: Joi.string().required(),
    email: Joi.string().email().allow(null, ''),
    billing_address: Joi.string().allow(null, ''),
    shipping_address: Joi.string().allow(null, ''),
    latitude: Joi.number().allow(null, ''),
    longitude: Joi.number().allow(null, ''),
    contact_person_name: Joi.string().allow(null, ''),
    contact_person_number: Joi.string().allow(null, ''),
    contact_person_job: Joi.string().allow(null, ''),

    // Profile fields
    assigned_to: Joi.string().allow(null, ''),
    lead_source: Joi.string().required(),
    referred_by: Joi.string().allow(null, ''),
    status: Joi.string().allow(null, ''),
    priority: Joi.string().allow(null, ''),
    service_requested: Joi.string().required(),
    notes: Joi.string().allow(null, '')
};

export const createLeadSchema = Joi.object(leadSchema);

export const updateLeadSchema = Joi.object({
    ...leadSchema,
    lead_type: Joi.string().valid('Individual', 'Company'),
    name: Joi.string(),
    primary_phone: Joi.string(),
    assigned_to: Joi.string().allow(null, ''),
    lead_source: Joi.string(),
    service_requested: Joi.string()
}).min(1);
