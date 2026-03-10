import Joi from 'joi';

export const quoteSchema = Joi.object({
    lead_id: Joi.string().allow(null, ''),
    customer_id: Joi.string().allow(null, ''),
    opportunity_id: Joi.string().allow(null, ''),
    quote_id: Joi.string().allow(null, ''),
    service_inquired: Joi.string().required(),
    discount_percent: Joi.number().min(0).max(100).allow(null, 0),
    tax_rate: Joi.number().min(0).max(100).allow(null, 15.0),
    expiration_date: Joi.date().iso().required(),
    internal_margin_percent: Joi.number().allow(null, 0),
    status: Joi.string().valid('Draft', 'Sent', 'Accepted', 'Rejected', 'Revised').default('Draft'),
    payment_terms: Joi.string().allow(null, '').default(''),
    delivery_terms: Joi.string().allow(null, '').default(''),
    warranty_information: Joi.string().allow(null, ''),
    legal_terms: Joi.string().allow(null, ''),
    coupon_code: Joi.string().allow(null, ''),
    coupon_discount_amount: Joi.number().allow(null, 0),
    estimated_labor_cost: Joi.number().allow(null),
    estimated_overhead: Joi.number().allow(null),
    estimated_material_cost: Joi.number().allow(null),
    estimated_profit_margin: Joi.number().allow(null),
    items: Joi.array().items(
        Joi.object({
            id: Joi.number(),
            product_id: Joi.string().allow(null, ''),
            sku: Joi.string().allow(null, ''),
            product_name: Joi.string().required(),
            quantity: Joi.number().min(1).default(1),
            unit_price: Joi.number().min(0).default(0),
            description: Joi.string().allow(null, '')
        })
    ).required()
});
