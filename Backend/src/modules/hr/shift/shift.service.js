import ShiftModel from './shift.model.js';

export default class ShiftService {
  constructor() {
    this.model = ShiftModel;
  }

  // --- Patterns ---
  async listPatterns(companyId) {
    return await this.model.listPatterns(companyId);
  }

  async createPattern(companyId, data) {
    return await this.model.createPattern(companyId, data);
  }

  async updatePattern(companyId, id, data) {
    return await this.model.updatePattern(companyId, id, data);
  }

  // --- Assignments ---
  async listAssignments(companyId, employeeId = null) {
    return await this.model.listAssignments(companyId, employeeId);
  }

  async assignShift(companyId, data) {
    // Note: overlapping shifts are prevented by the EXCLUDE USING GIST constraint in DB (Shift.sql)
    try {
      return await this.model.assignShift(companyId, data);
    } catch (err) {
      if (err.message.includes('conflicting key value violates exclusion constraint')) {
        throw new Error('Employee already has an overlapping shift assignment for the specified period.');
      }
      throw err;
    }
  }
}
