import { ok, created, badRequest, internal } from '../../../utils/apiResponse.js';
import OrgStructureService from './orgStructure.service.js';

const OrgStructureController = {
    async addReportingChain(req, res) {
        try {
            const { companyID } = req.auth;
            const chain = await OrgStructureService.addReportingChain(companyID, req.body);
            return created(res, chain);
        } catch (err) {
            if (err.message.includes('Circular reporting reference')) {
                return badRequest(res, err.message);
            }
            return internal(res, err.message);
        }
    },

    async updateReportingChain(req, res) {
        try {
            const { companyID } = req.auth;
            const { id } = req.params;
            const chain = await OrgStructureService.updateReportingChain(companyID, id, req.body);
            return ok(res, chain);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async list(req, res) {
        try {
            const { companyID } = req.auth;
            const chains = await OrgStructureService.list(companyID);
            return ok(res, chains);
        } catch (err) {
            return internal(res, err.message);
        }
    },

    async getHierarchy(req, res) {
        try {
            const { companyID } = req.auth;
            const hierarchy = await OrgStructureService.getHierarchy(companyID);
            return ok(res, hierarchy);
        } catch (err) {
            return internal(res, err.message);
        }
    }
};

export default OrgStructureController;
