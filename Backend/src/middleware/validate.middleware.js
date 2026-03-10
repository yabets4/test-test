import Joi from 'joi';
import { badRequest } from '../utils/apiResponse.js';

export default function validate(schema) {
  return (req, res, next) => {
    // Determine data source based on method
    const data = req.method === 'GET' ? req.query : req.body;

    const { error, value } = schema.validate(
      data,
      { abortEarly: false, stripUnknown: true }
    );

    if (error) {
      return badRequest(res, error.details.map(d => d.message).join(', '));
    }

    // Assign sanitized values back
    if (req.method === 'GET') {
      req.query = value;
    } else {
      req.body = value;
    }

    next();
  };
}
