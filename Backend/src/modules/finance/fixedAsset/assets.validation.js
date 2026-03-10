import Joi from 'joi';

export const createAssetSchema = Joi.object({
    asset_name: Joi.string().required(),
    asset_number: Joi.string().allow(null),
    purchase_date: Joi.date().iso().required(),
    purchase_price: Joi.number().min(0).required(),
    salvage_value: Joi.number().min(0).default(0),
    useful_life_years: Joi.number().min(1).required(),
    depreciation_method: Joi.string().valid('Straight-Line', 'Declining-Balance').default('Straight-Line'),
    description: Joi.string().allow('', null)
});

export const updateAssetSchema = Joi.object({
    asset_name: Joi.string(),
    salvage_value: Joi.number().min(0),
    useful_life_years: Joi.number().min(1),
    status: Joi.string().valid('Active', 'Disposed', 'Sold'),
    accumulated_depreciation: Joi.number().min(0),
    current_value: Joi.number().min(0)
});
