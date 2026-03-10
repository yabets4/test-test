// src/modules/inventory/rawMaterialMovement/rawMaterialMovement.service.js
import { RawMaterialMovementModel } from './rawMaterialMovement.model.js';

export const RawMaterialMovementService = {
  async listMovements(companyId) {
    return RawMaterialMovementModel.findAll(companyId);
  },

  async getMovementById(companyId, movementId) {
    return RawMaterialMovementModel.findById(companyId, movementId);
  },

  async getMovementsForMaterial(companyId, rawMaterialId) {
    return RawMaterialMovementModel.findByRawMaterialId(companyId, rawMaterialId);
  },

  async recordMovement(companyId, data, user) {
    if (!data.rawMaterialId || !data.movementType || !data.quantity) {
      throw new Error("Missing required fields: rawMaterialId, movementType, quantity.");
    }
    if (parseFloat(data.quantity) <= 0) throw new Error("Quantity must be positive.");
    return RawMaterialMovementModel.create(companyId, data, user);
  },

  async getLookupData(companyId) {
    return RawMaterialMovementModel.getLookupData(companyId);
  },

  async deleteMovement(companyId, movementId, user) {
    const deletedMovement = await RawMaterialMovementModel.delete(companyId, movementId, user);
    if (!deletedMovement) {
      throw new Error("Movement not found or already deleted.");
    }
    return deletedMovement;
  },

  async updateMovement(companyId, movementId, data) {
    if (!data || Object.keys(data).length === 0) {
      throw new Error('No data provided for update.');
    }
    const updated = await RawMaterialMovementModel.update(companyId, movementId, data);
    if (!updated) {
      throw new Error('Movement not found');
    }
    return updated;
  }
};
