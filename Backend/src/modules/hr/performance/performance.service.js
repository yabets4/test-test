import PerformanceModel from './performance.model.js';

export default class PerformanceService {
  async listReviews(companyId, opts = {}) {
    return await PerformanceModel.findReviews(companyId, opts);
  }

  async getReview(companyId, reviewId) {
    return await PerformanceModel.getReview(companyId, reviewId);
  }

  async createReview(companyId, data) {
    return await PerformanceModel.createReview(companyId, data);
  }

  // Recommendations
  async createRecommendation(companyId, data) {
    if (!data.employee_id || !data.suggested_job_level_id) {
      throw new Error('Employee ID and Suggested Job Level are required for a promotion recommendation.');
    }
    return await PerformanceModel.createPromotionRecommendation(companyId, data);
  }

  async approveRecommendation(companyId, id) {
    return await PerformanceModel.approveRecommendation(companyId, id);
  }

  async rejectRecommendation(companyId, id, data) {
    if (!data.rejection_reason || !data.rejected_by) {
      throw new Error('Rejection reason and Rejected By (HR User ID) are required to maintain legal defensibility for AI overrides.');
    }
    return await PerformanceModel.rejectRecommendation(companyId, id, data);
  }

  async listRecommendations(companyId, employeeId) {
    return await PerformanceModel.listRecommendations(companyId, employeeId);
  }

  // Dashboard & Misc
  async dashboard(companyId) {
    return await PerformanceModel.dashboardSummary(companyId);
  }
}
