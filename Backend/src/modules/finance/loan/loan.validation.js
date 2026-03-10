import Joi from 'joi';

export const createLoanSchema = Joi.object({
    name: Joi.string().required(),
    lender: Joi.string().required(),
    originalAmount: Joi.number().positive().required(),
    interestRate: Joi.number().min(0).required(),
    termInMonths: Joi.number().integer().min(1).required(),
    startDate: Joi.date().iso().required(),
    nextPaymentDate: Joi.date().iso().min(Joi.ref('startDate')).allow(null)
});

export const createLiabilitySchema = Joi.object({
    name: Joi.string().required(),
    type: Joi.string().valid('Tax', 'Legal', 'Other').required(),
    creditor: Joi.string().required(),
    amount: Joi.number().positive().required(),
    dueDate: Joi.date().iso().required()
});
