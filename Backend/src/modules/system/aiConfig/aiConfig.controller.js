import service from './aiConfig.service.js';
import { ok, created } from '../../../utils/apiResponse.js';

export default {
    getAiConfig: async (req, res, next) => {
        try {
            const companyId = req.auth?.companyId || req.auth?.company_id || req.auth?.companyID || req.headers['x-company-id'];
            if (!companyId) throw new Error('Company ID not found in security context');

            const config = await service.getAiConfig(companyId);
            return ok(res, config || {});
        } catch (e) {
            next(e);
        }
    },

    updateAiConfig: async (req, res, next) => {
        try {
            const companyId = req.auth?.companyId || req.auth?.company_id || req.auth?.companyID || req.headers['x-company-id'];
            if (!companyId) throw new Error('Company ID not found in security context');

            const config = await service.upsertAiConfig(companyId, req.body);
            return ok(res, config);
        } catch (e) {
            next(e);
        }
    }
};
