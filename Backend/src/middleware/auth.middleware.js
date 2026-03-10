import jwt from 'jsonwebtoken';
import { appConfig } from '../config/index.js';
import { unauthorized } from '../utils/apiResponse.js';

export default function auth(required = true) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      if (!required) return next();
      return unauthorized(res, 'Missing token');
    }

    try {
      const decoded = jwt.verify(token, appConfig.jwtSecret);

      // Canonical property (req.auth) for modern code
      req.auth = {
        user: decoded.sub,
        userId: decoded.sub, // Alias
        roles: decoded.roles || (decoded.role ? [decoded.role] : []),
        companyId: decoded.company_id,
        companyID: decoded.company_id, // Backward compatibility
        gps: decoded.gps,
        ...decoded // Spread the rest
      };

      // Legacy property (req.user) for older code
      req.user = req.auth;

      return next();
    } catch (e) {
      return unauthorized(res, 'Invalid or expired token');
    }
  };
}
