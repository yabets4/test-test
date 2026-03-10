import Joi from 'joi';

export const createPayrollRunSchema = Joi.object({
    payPeriod: Joi.string().required(), // e.g., '2026-06'
    postingDate: Joi.date().iso().required(),
    totalCost: Joi.number().min(0).required(),
    grossPay: Joi.number().min(0).required(),
    netPay: Joi.number().min(0).required(),
    employeeTaxes: Joi.number().min(0).default(0),
    employerTaxes: Joi.number().min(0).default(0)
});
