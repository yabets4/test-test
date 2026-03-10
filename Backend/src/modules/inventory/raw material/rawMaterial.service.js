// src/modules/inventory/rawMaterials/rawMaterials.service.js
import { RawMaterialsModel } from "./rawMaterial.model.js";

export const RawMaterialsService = {
  async list(companyId) {
    return await RawMaterialsModel.findAll(companyId);
  },
  async listLocation(companyId) {
    return await RawMaterialsModel.findAllLocation(companyId);
  },

  async get(companyId, rawMaterialId) {
    return await RawMaterialsModel.findById(companyId, rawMaterialId);
  },

  async create(companyId, data) {
    const requiredFields = ["name", "category_id"];
    const missing = requiredFields.filter(f => !data[f]);
    if (missing.length) throw new Error(`Missing required fields: ${missing.join(", ")}`);

    // Default validation
    if (data.reorder_point < 0) throw new Error("Reorder point cannot be negative");
    if (data.reorder_quantity < 0) throw new Error("Reorder quantity cannot be negative");

    return await RawMaterialsModel.insert(companyId, data);
  },

  async update(companyId, rawMaterialId, data) {
    if (data.reorder_point < 0) throw new Error("Reorder point cannot be negative");
    return await RawMaterialsModel.update(companyId, rawMaterialId, data);
  },

  async delete(companyId, rawMaterialId) {
    const deleted = await RawMaterialsModel.delete(companyId, rawMaterialId);
    if (!deleted) throw new Error("Raw material not found");
    return true;
  },

  async receiveBatch(companyId, materialId, data, user) {
    const required = ["quantity", "unit_cost"];
    const missing = required.filter(f => !data[f]);
    if (missing.length) throw new Error(`Missing fields for receipt: ${missing.join(", ")}`);

    if (data.quantity <= 0) throw new Error("Quantity must be positive");
    if (data.unit_cost <= 0) throw new Error("Unit cost must be positive");

    return await RawMaterialsModel.receiveBatch(companyId, materialId, data, user);
  },

  async updateBatchStatus(companyId, batchId, status) {
    const valid = ['active', 'depleted', 'recalled', 'quarantine'];
    if (!valid.includes(status)) throw new Error("Invalid batch status");
    return await RawMaterialsModel.updateBatchStatus(companyId, batchId, status);
  },

  // ======= VARIANTS =======

  async getVariants(companyId, rawMaterialId) {
    return await RawMaterialsModel.getVariants(companyId, rawMaterialId);
  },

  async addVariant(companyId, rawMaterialId, data) {
    if (!data.name) throw new Error("Variant name is required");
    return await RawMaterialsModel.insertVariant(companyId, rawMaterialId, data);
  },

  async updateVariant(companyId, variantId, data) {
    if (!data.name) throw new Error("Variant name is required");
    return await RawMaterialsModel.updateVariant(companyId, variantId, data);
  },

  async deleteVariant(companyId, variantId) {
    const deleted = await RawMaterialsModel.deleteVariant(companyId, variantId);
    if (!deleted) throw new Error("Variant not found");
    return true;
  }
};
