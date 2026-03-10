import Joi from 'joi';

export const createInvoiceSchema = Joi.object({
    invoice_number: Joi.string().max(100).allow(null).label('Invoice Number'), // Auto-generated if null
    customer_id: Joi.string().required().label('Customer ID'),
    customer_name: Joi.string().allow('', null).label('Customer Name'),
    invoice_date: Joi.date().iso().required().label('Invoice Date'),
    due_date: Joi.date().iso().min(Joi.ref('invoice_date')).allow(null).label('Due Date'),
    description: Joi.string().allow('', null).label('Description'),
    total_amount: Joi.number().min(0).required().label('Total Amount'),
    status: Joi.string().valid('Draft', 'Posted').default('Draft'),

    lines: Joi.array().items(
        Joi.object({
            item_id: Joi.string().allow(null),
            description: Joi.string().required(),
            quantity: Joi.number().required(),
            unit_price: Joi.number().min(0).required(),
            line_amount: Joi.number().required()
        })
    ).min(1).required().label('Invoice Lines'),

    attachments: Joi.array().items(
        Joi.object({
            file_name: Joi.string(),
            file_url: Joi.string().uri(),
            storage_name: Joi.string()
        })
    ).optional()
});

export const recordPaymentSchema = Joi.object({
    payment_date: Joi.date().iso().required(),
    amount: Joi.number().positive().required(),
    method: Joi.string().required(),
    reference: Joi.string().allow('', null)
});

export const updateStatusSchema = Joi.object({
    status: Joi.string().valid('Draft', 'Posted', 'Paid', 'Voided', 'Reversed').required()
});
