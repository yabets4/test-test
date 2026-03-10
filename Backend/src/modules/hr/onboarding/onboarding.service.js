import { OnboardingModel } from './onboarding.model.js';

export default class OnboardingService {
  constructor() {
    this.model = OnboardingModel;
  }

  // Templates
  async listTemplates(companyId, type = 'onboarding') {
    return await this.model.listTemplates(companyId, type);
  }

  async getTemplate(companyId, id) {
    return await this.model.getTemplate(companyId, id);
  }

  async createTemplate(companyId, data) {
    return await this.model.createTemplate(companyId, data);
  }

  // Processes
  async listProcesses(companyId, opts = {}) {
    return await this.model.listProcesses(companyId, opts);
  }

  async getProcess(companyId, id) {
    return await this.model.getProcess(companyId, id);
  }

  async createProcess(companyId, data) {
    if (!data.employee_id || !data.template_id) {
      throw new Error('Employee ID and Template ID are required to initiate an onboarding process.');
    }
    return await this.model.createProcess(companyId, data);
  }

  async updateTaskStatus(companyId, processId, ptTaskId, status, notes) {
    return await this.model.updateTaskStatus(companyId, processId, ptTaskId, status, notes);
  }

  async checkOverdueTasks(companyId) {
    return await this.model.getOverdueTasks(companyId);
  }
}
