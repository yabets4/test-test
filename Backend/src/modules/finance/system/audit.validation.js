import Joi from 'joi';

export const logEventSchema = Joi.object({
    eventType: Joi.string().required(),
    userId: Joi.string().required(),
    sourceModule: Joi.string().required(),
    sourceRefId: Joi.string().required(),
    description: Joi.string().required(),
    payload: Joi.object().optional(),
    status: Joi.string().valid('Success', 'Failed').default('Success')
});
