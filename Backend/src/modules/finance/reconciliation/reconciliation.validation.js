import Joi from 'joi';

export const matchTransactionSchema = Joi.object({
    internal_id: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
    bank_transaction_id: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
    match_date: Joi.date().iso().default(Date.now)
});

export const adjustTransactionSchema = Joi.object({
    description: Joi.string().required(),
    amount: Joi.number().positive().required(),
    type: Joi.string().valid('debit', 'credit').required(),
    date: Joi.date().iso().required(),
    account_id: Joi.string().optional() // If allocating to a specific expense account immediately
});
