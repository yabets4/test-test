import ShiftService from './shift.service.js';
import { ok, created, badRequest } from '../../../utils/apiResponse.js';

const service = new ShiftService();

export default class ShiftController {
  // --- Patterns ---
  static async listPatterns(req, res, next) {
    try {
      const companyId = req.auth && req.auth.companyID;
      const rows = await service.listPatterns(companyId);
      return ok(res, rows);
    } catch (e) {
      next(e);
    }
  }

  static async createPattern(req, res, next) {
    try {
      const companyId = req.auth && req.auth.companyID;
      const createdRec = await service.createPattern(companyId, req.body);
      return created(res, createdRec);
    } catch (e) {
      next(e);
    }
  }

  static async updatePattern(req, res, next) {
    try {
      const companyId = req.auth && req.auth.companyID;
      const updated = await service.updatePattern(companyId, req.params.id, req.body);
      return ok(res, updated);
    } catch (e) {
      next(e);
    }
  }

  // --- Assignments ---
  static async listAssignments(req, res, next) {
    try {
      const companyId = req.auth && req.auth.companyID;
      const { employeeId } = req.params;
      const rows = await service.listAssignments(companyId, employeeId);
      return ok(res, rows);
    } catch (e) {
      next(e);
    }
  }

  static async assignShift(req, res, next) {
    try {
      const companyId = req.auth && req.auth.companyID;
      try {
        const assignment = await service.assignShift(companyId, req.body);
        return created(res, assignment);
      } catch (e) {
        return badRequest(res, e.message);
      }
    } catch (e) {
      next(e);
    }
  }
}
