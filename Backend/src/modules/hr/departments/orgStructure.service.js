import OrgStructureModel from './orgStructure.model.js';

const OrgStructureService = {
    async addReportingChain(companyId, data) {
        return await OrgStructureModel.addReportingChain(companyId, data);
    },

    async updateReportingChain(companyId, id, data) {
        return await OrgStructureModel.updateReportingChain(companyId, id, data);
    },

    async list(companyId) {
        return await OrgStructureModel.list(companyId);
    },

    async getHierarchy(companyId) {
        return await OrgStructureModel.getHierarchy(companyId);
    }
};

export default OrgStructureService;
