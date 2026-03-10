import Joi from 'joi';

export const generateReportSchema = Joi.object({
    report_type: Joi.string().valid('Balance Sheet', 'Income Statement', 'Cash Flow', 'Trial Balance').required(),
    start_date: Joi.date().iso().required(),
    end_date: Joi.date().iso().min(Joi.ref('start_date')).required(),
    format: Joi.string().valid('PDF', 'CSV', 'JSON').default('JSON')
});
