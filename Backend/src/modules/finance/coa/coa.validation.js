import Joi from 'joi';

export const createAccountSchema = Joi.object({
    account_number: Joi.string().required(),
    account_name: Joi.string().required(),
    account_type: Joi.string().valid('Asset', 'Liability', 'Equity', 'Revenue', 'Expense').required(),
    description: Joi.string().allow('', null),
    parent_id: Joi.string().allow(null),
    is_cash_flow_relevant: Joi.boolean().default(false),
    is_control_account: Joi.boolean().default(false),
    status: Joi.string().valid('Active', 'Inactive').default('Active')
});

export const updateAccountSchema = Joi.object({
    account_name: Joi.string(),
    account_type: Joi.string().valid('Asset', 'Liability', 'Equity', 'Revenue', 'Expense'),
    description: Joi.string().allow('', null),
    parent_id: Joi.string().allow(null),
    is_cash_flow_relevant: Joi.boolean(),
    status: Joi.string().valid('Active', 'Inactive')
});
