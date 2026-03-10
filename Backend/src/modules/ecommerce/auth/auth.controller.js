import { AuthService } from './auth.service.js';
import { ok, badRequest, unauthorized } from '../../../utils/apiResponse.js';

export const AuthController = {
    async login(req, res) {
        try {
            const { email, password, company_id } = req.body;
            if (!email || !password || !company_id) {
                return badRequest(res, 'Missing credentials');
            }

            const result = await AuthService.login(company_id, email, password);
            return ok(res, result);
        } catch (err) {
            if (err.message === 'Invalid credentials') {
                return unauthorized(res, err.message);
            }
            console.error('Portal Login Error:', err);
            return badRequest(res, 'Login failed');
        }
    },

    async register(req, res) {
        try {
            const { company_id } = req.body;
            if (!company_id) return badRequest(res, 'Company ID required');

            const result = await AuthService.register(company_id, req.body);
            return ok(res, result);
        } catch (err) {
            console.error('Portal Register Error:', err);
            return badRequest(res, err.message || 'Registration failed');
        }
    }
};
