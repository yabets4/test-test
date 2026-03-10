// src/modules/inventory/rawMaterials/rawMaterials.controller.js
import { RawMaterialsService } from "./rawMaterial.service.js";
import { ok, badRequest, notFound } from "../../../utils/apiResponse.js";
import { getCompanyNameById } from "../../../middleware/services/company.service.js";

export async function getRawMaterials(req, res) {
  try {
    const { companyID } = req.auth;

    const materials = await RawMaterialsService.list(companyID);
    return ok(res, materials);
  } catch (err) {
    console.log(err);

    return badRequest(res, err.message);
  }
}

export async function getLocation(req, res) {
  try {
    const { companyID } = req.auth;
    const materials = await RawMaterialsService.listLocation(companyID);
    return ok(res, materials);
  } catch (err) {
    console.log(err);

    return badRequest(res, err.message);
  }
}

export async function getRawMaterial(req, res) {
  try {
    const { companyID } = req.auth;
    const { id } = req.params;
    const material = await RawMaterialsService.get(companyID, id);
    if (!material) return notFound(res, "Raw material not found");
    return ok(res, material);
  } catch (err) {
    console.log(err);

    return badRequest(res, err.message);
  }
}

export async function createRawMaterial(req, res) {
  try {
    const { companyID } = req.auth;
    let data = { ...req.body };
    console.log(data);


    // 1️⃣ Fetch company name for reference only
    const companyName = await getCompanyNameById(companyID) || 'default';
    const safeName = companyName.replace(/[^a-zA-Z0-9-_]/g, '_');

    // 2️⃣ Set DB path to match Multer's folder structure
    if (req.file) {
      data.image_url = `/uploads/${safeName}/rawMaterials/${req.file.filename}`;
    }

    // Ensure numeric location_id if provided
    if (data.location_id) {
      const parsed = parseInt(data.location_id, 10);
      data.location_id = Number.isNaN(parsed) ? data.location_id : parsed;
    }

    const newMaterial = await RawMaterialsService.create(companyID, data);
    return ok(res, newMaterial);

  } catch (err) {
    console.log(err);
    return badRequest(res, err.message);
  }
}

// ------------------------
// UPDATE RAW MATERIAL
export async function updateRawMaterial(req, res) {
  try {
    const { companyID } = req.auth;
    const { id } = req.params;
    console.log();

    let data = { ...req.body };

    // Fetch company name for reference only
    const companyName = await getCompanyNameById(companyID) || 'default';
    const safeName = companyName.replace(/[^a-zA-Z0-9-_]/g, '_');

    // Set DB path to match Multer's folder structure
    if (req.file) {
      data.image_url = `/uploads/${safeName}/rawMaterials/${req.file.filename}`;
    }

    // Ensure numeric location_id if provided
    if (data.location_id) {
      const parsed = parseInt(data.location_id, 10);
      data.location_id = Number.isNaN(parsed) ? data.location_id : parsed;
    }

    const updated = await RawMaterialsService.update(companyID, id, data);
    return ok(res, updated);

  } catch (err) {
    console.log(err);
    return badRequest(res, err.message);
  }
}

export async function deleteRawMaterial(req, res) {
  try {
    const { companyID } = req.auth;
    const { id } = req.params;
    await RawMaterialsService.delete(companyID, id);
    return ok(res, { message: "Deleted successfully" });
  } catch (err) {
    return badRequest(res, err.message);
  }
}

// ======= BATCHES =======

export async function receiveBatch(req, res) {
  try {
    const { companyID, user } = req.auth;
    const { id: materialId } = req.params;
    const data = { ...req.body };

    // Format data
    data.quantity = parseFloat(data.quantity);
    data.unit_cost = parseFloat(data.unit_cost);
    if (data.location_id) data.location_id = parseInt(data.location_id, 10);

    const batch = await RawMaterialsService.receiveBatch(companyID, materialId, data, user);
    return ok(res, batch);
  } catch (err) {
    console.error(err);
    return badRequest(res, err.message);
  }
}

export async function updateBatchStatus(req, res) {
  try {
    const { companyID } = req.auth;
    const { batchId } = req.params;
    const { status } = req.body;

    const updated = await RawMaterialsService.updateBatchStatus(companyID, batchId, status);
    return ok(res, updated);
  } catch (err) {
    return badRequest(res, err.message);
  }
}

// ======= VARIANTS =======

export async function getVariants(req, res) {
  try {
    const { companyID } = req.auth;
    const { id: rawMaterialId } = req.params;
    const variants = await RawMaterialsService.getVariants(companyID, rawMaterialId);
    return ok(res, variants);
  } catch (err) {
    return badRequest(res, err.message);
  }
}

export async function addVariant(req, res) {
  try {
    const { companyID } = req.auth;
    const { id: rawMaterialId } = req.params;
    const variant = await RawMaterialsService.addVariant(companyID, rawMaterialId, req.body);
    return ok(res, variant);
  } catch (err) {
    return badRequest(res, err.message);
  }
}

export async function updateVariant(req, res) {
  try {
    const { companyID } = req.auth;
    const { variantId } = req.params;
    const updated = await RawMaterialsService.updateVariant(companyID, variantId, req.body);
    return ok(res, updated);
  } catch (err) {
    return badRequest(res, err.message);
  }
}

export async function deleteVariant(req, res) {
  try {
    const { companyID } = req.auth;
    const { variantId } = req.params;
    await RawMaterialsService.deleteVariant(companyID, variantId);
    return ok(res, { message: "Variant deleted successfully" });
  } catch (err) {
    return badRequest(res, err.message);
  }
}
