import { OpportunityModel } from './opportunity.model.js';

export const OpportunityService = {
    async getAllOpportunities(companyId) {
        return OpportunityModel.findAll(companyId);
    },

    async getOpportunityById(companyId, opportunityId) {
        return OpportunityModel.findById(companyId, opportunityId);
    },

    async createOpportunity(companyId, data) {
        return OpportunityModel.create(companyId, data);
    },

    async updateOpportunity(companyId, opportunityId, data) {
        return OpportunityModel.update(companyId, opportunityId, data);
    },

    async deleteOpportunity(companyId, opportunityId) {
        return OpportunityModel.remove(companyId, opportunityId);
    },

    async getOpportunityInfo(companyId) {
        return OpportunityModel.getInfo(companyId);
    }
};
