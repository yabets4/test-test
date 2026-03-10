import LeavePolicyService from './leavePolicy.service.js';
import { ok, created, notFound, noContent } from '../../../utils/apiResponse.js';

const service = new LeavePolicyService();

export default class LeavePolicyController {
    static async getAll(req, res, next) {
        try {
            const companyId = req.auth.companyID;
            const policies = await service.getAllPolicies(companyId);
            return ok(res, policies);
        } catch (e) {
            next(e);
        }
    }

    static async getById(req, res, next) {
        try {
            const companyId = req.auth.companyID;
            const policy = await service.getPolicyById(companyId, req.params.id);
            if (!policy) return notFound(res, 'Leave policy not found');
            return ok(res, policy);
        } catch (e) {
            next(e);
        }
    }

    static async create(req, res, next) {
        try {
            const companyId = req.auth.companyID;
            const policy = await service.createPolicy(companyId, req.body);
            return created(res, policy);
        } catch (e) {
            next(e);
        }
    }

    static async update(req, res, next) {
        try {
            const companyId = req.auth.companyID;
            const policy = await service.updatePolicy(companyId, req.params.id, req.body);
            if (!policy) return notFound(res, 'Leave policy not found');
            return ok(res, policy);
        } catch (e) {
            next(e);
        }
    }

    static async delete(req, res, next) {
        try {
            const companyId = req.auth.companyID;
            const policy = await service.deletePolicy(companyId, req.params.id);
            if (!policy) return notFound(res, 'Leave policy not found');
            return noContent(res);
        } catch (e) {
            next(e);
        }
    }
}
