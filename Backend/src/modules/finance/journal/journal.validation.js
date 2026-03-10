import Joi from 'joi';

export const createJournalSchema = Joi.object({
    journal_number: Joi.string().allow(null),
    journal_date: Joi.date().iso().required(),
    description: Joi.string().required(),
    status: Joi.string().valid('Draft', 'Posted').default('Draft'),
    source_module: Joi.string().allow(null),
    source_ref_id: Joi.string().allow(null),

    lines: Joi.array().items(
        Joi.object({
            account_id: Joi.string().required(),
            description: Joi.string().allow('', null),
            debit: Joi.number().min(0).default(0),
            credit: Joi.number().min(0).default(0)
        })
    ).min(2).custom((value, helpers) => {
        // Custom validation: Debits must equal Credits
        const totalDebit = value.reduce((sum, line) => sum + (line.debit || 0), 0);
        const totalCredit = value.reduce((sum, line) => sum + (line.credit || 0), 0);
        // Allow small float drift? No, strictly use cents or exact equality for financial robustness
        if (Math.abs(totalDebit - totalCredit) > 0.001) {
            return helpers.error('any.invalid', { message: `Journal must balance. Debits: ${totalDebit}, Credits: ${totalCredit}` });
        }
        return value;
    }).required().label('Journal Lines')
});

export const updateJournalSchema = Joi.object({
    journal_number: Joi.string().allow(null),
    journal_date: Joi.date().iso(),
    description: Joi.string(),
    status: Joi.string().valid('Draft', 'Posted'),

    lines: Joi.array().items(
        Joi.object({
            account_id: Joi.string().required(),
            description: Joi.string().allow('', null),
            debit: Joi.number().min(0).default(0),
            credit: Joi.number().min(0).default(0)
        })
    ).min(2)
});
