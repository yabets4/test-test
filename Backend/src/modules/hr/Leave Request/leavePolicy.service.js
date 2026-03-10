import LeavePolicyModel from './leavePolicy.model.js';

export default class LeavePolicyService {
    constructor() {
        this.model = new LeavePolicyModel();
    }

    async getAllPolicies(companyId) {
        return await this.model.findAll(companyId);
    }

    async getPolicyById(companyId, id) {
        return await this.model.findById(companyId, id);
    }

    async createPolicy(companyId, data) {
        return await this.model.create(companyId, data);
    }

    async updatePolicy(companyId, id, data) {
        return await this.model.update(companyId, id, data);
    }

    async deletePolicy(companyId, id) {
        return await this.model.delete(companyId, id);
    }
}
