import jwt from 'jsonwebtoken';
import { appConfig } from '../../config/index.js';
import { unauthorized } from '../../utils/apiResponse.js';

/**
 * JWT Authentication middleware
 * @param {boolean} required - whether authentication is required
 */
export default function auth(required = true) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      if (!required) return next();
      return unauthorized(res, 'Missing token');
    }

    try {
      const decoded = jwt.verify(token, appConfig.jwtSecret);

      // Structured auth info
      req.auth = {
        id: decoded.id,
        name: decoded.name,
        email: decoded.email,
        type: decoded.type,
        is_customer: decoded.is_customer
      };

      next();
    } catch (err) {
      return unauthorized(res, 'Invalid token');
    }
  };
}
