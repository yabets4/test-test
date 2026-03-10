import DesignService from './design.service.js';
import { ok, created, badRequest, notFound } from '../../../utils/apiResponse.js';
import { getCompanyNameById } from '../../../middleware/services/company.service.js';
import pool from '../../../loaders/db.loader.js';
import { ProjectModel } from '../../project/project/project.model.js';

export async function getDesigns(req, res) {
  try {
    const { companyID } = req.auth;
    const { productId } = req.query;
    const designs = await DesignService.list(companyID, productId);
    // normalize upload paths to absolute URLs for client convenience
    const hostBase = `${req.protocol}://${req.get('host')}`;
    const normalizePath = (p) => {
      if (!p) return p;
      // fix older records that used /designs/ folder
      const fixed = p.replace('/designs/', '/products/');
      return fixed && fixed.startsWith('/') ? `${hostBase}${fixed}` : fixed;
    };

    const normalized = (Array.isArray(designs) ? designs : []).map(d => ({
      ...d,
      image_urls: Array.isArray(d.image_urls) ? d.image_urls.map(u => normalizePath(u)) : d.image_urls,
      image_url: normalizePath(d.image_url),
      ar_glb_url: normalizePath(d.ar_glb_url),
      ar_usdz_url: normalizePath(d.ar_usdz_url),
      source_file_url: normalizePath(d.source_file_url),
      id: d.design_id || d.designId || d.id || d._id || null,
      name: d.design_name || d.designName || d.name || null
    }));
    return ok(res, normalized);
  } catch (err) {
    console.error(err);
    return badRequest(res, err.message);
  }
}

export async function getDesign(req, res) {
  try {
    const { companyID } = req.auth;
    const { id } = req.params;
    const design = await DesignService.get(companyID, id);
    if (!design) return notFound(res, 'Design not found');
    const hostBase = `${req.protocol}://${req.get('host')}`;
    const normalizePath = (p) => {
      if (!p) return p;
      const fixed = p.replace('/designs/', '/products/');
      return fixed && fixed.startsWith('/') ? `${hostBase}${fixed}` : fixed;
    };

    const normalized = {
      ...design,
      image_urls: Array.isArray(design.image_urls) ? design.image_urls.map(u => normalizePath(u)) : design.image_urls,
      image_url: normalizePath(design.image_url),
      ar_glb_url: normalizePath(design.ar_glb_url),
      ar_usdz_url: normalizePath(design.ar_usdz_url),
      source_file_url: normalizePath(design.source_file_url),
      id: design.design_id || design.designId || design.id || design._id || null,
      name: design.design_name || design.designName || design.name || null
    };
    return ok(res, normalized);
  } catch (err) {
    console.error(err);
    return badRequest(res, err.message);
  }
}

export async function createDesign(req, res) {
  try {
    const { companyID } = req.auth;
    let data = { ...req.body };

    const companyName = await getCompanyNameById(companyID) || 'default';
    const safeName = companyName.replace(/[^a-zA-Z0-9-_]/g, '_');

    if (req.files) {
      const companyName = await getCompanyNameById(companyID) || 'default';
      const safeName = companyName.replace(/[^a-zA-Z0-9-_]/g, '_');
      const base = `/uploads/${safeName}/products/`;

      if (req.files.images) {
        const urls = req.files.images.map(f => `${base}${f.filename}`);
        data.image_urls = urls;
        data.image_url = urls[0];
      }
      if (req.files.ar_model) {
        data.ar_glb_url = `${base}${req.files.ar_model[0].filename}`;
      }
      if (req.files.ar_model_ios) {
        data.ar_usdz_url = `${base}${req.files.ar_model_ios[0].filename}`;
      }
      if (req.files.source_file) {
        data.source_file_url = `${base}${req.files.source_file[0].filename}`;
      }
    }

    const createdDesign = await DesignService.create(companyID, data);
    return created(res, createdDesign);
  } catch (err) {
    console.error(err);
    return badRequest(res, err.message);
  }
}

export async function updateDesign(req, res) {
  try {
    const { companyID } = req.auth;
    const { id } = req.params;
    let data = { ...req.body };

    const companyName = await getCompanyNameById(companyID) || 'default';
    const safeName = companyName.replace(/[^a-zA-Z0-9-_]/g, '_');
    if (req.files) {
      const companyName = await getCompanyNameById(companyID) || 'default';
      const safeName = companyName.replace(/[^a-zA-Z0-9-_]/g, '_');
      const base = `/uploads/${safeName}/products/`;

      if (req.files.images) {
        const urls = req.files.images.map(f => `${base}${f.filename}`);
        data.image_urls = urls;
        data.image_url = urls[0];
      }
      if (req.files.ar_model) {
        data.ar_glb_url = `${base}${req.files.ar_model[0].filename}`;
      }
      if (req.files.ar_model_ios) {
        data.ar_usdz_url = `${base}${req.files.ar_model_ios[0].filename}`;
      }
      if (req.files.source_file) {
        data.source_file_url = `${base}${req.files.source_file[0].filename}`;
      }
    }

    const updated = await DesignService.update(companyID, id, data);
    return ok(res, updated);
  } catch (err) {
    console.error(err);
    return badRequest(res, err.message);
  }
}

export async function deleteDesign(req, res) {
  try {
    const { companyID } = req.auth;
    const { id } = req.params;
    await DesignService.delete(companyID, id);
    return ok(res, { message: 'Deleted successfully' });
  } catch (err) {
    console.error(err);
    return badRequest(res, err.message);
  }
}

export async function updateDesignStatus(req, res) {
  try {
    const { companyID } = req.auth;
    const { id } = req.params;
    const { status, note } = req.body;

    const reviewer_id = req.auth.userID || req.auth.userId || null;
    const reviewer_name = req.auth.name || req.auth.username || null;

    const noteObj = {
      reviewer_id,
      reviewer_name,
      note: note || null,
      created_at: new Date().toISOString()
    };

    const updated = await DesignService.updateStatus(companyID, id, status, noteObj);

    if (updated) {
      // 1. Notification trigger for Approve/Reject
      if (status === 'Approved' || status === 'Rejected') {
        const creatorId = updated.created_by;
        if (creatorId) {
          try {
            await pool.query(
              `INSERT INTO notifications (company_id, user_id, type, title, body, reference_id)
               VALUES ($1, $2, 'design_review', $3, $4, $5)`,
              [companyID, creatorId, `Design ${status}`, `Your design "${updated.design_name || updated.name || 'Untitled'}" has been ${status.toLowerCase()}.`, id]
            );
          } catch (err) {
            console.error('Failed to send design notification:', err);
          }
        }
      }

      // 2. Auto Create Project Flow (Opt-in concept, here we always do it if no project exists yet)
      if (status === 'Approved' && updated.product_id) {
        try {
          const { rows } = await pool.query(
            `SELECT 1 FROM projects WHERE company_id = $1 AND linked_design_file_template_id = $2`,
            [companyID, id]
          );
          if (rows.length === 0) {
            await ProjectModel.create(companyID, {
              name: `Production: ${updated.design_name || updated.name || 'Untitled'}`,
              status: 'Draft',
              type: 'Production',
              linked_design_file_template_id: id,
              product_id: updated.product_id
            });
          }
        } catch (err) {
          console.error('Failed to auto-create project from design:', err);
        }
      }
    }

    return ok(res, updated);
  } catch (err) {
    console.error(err);
    return badRequest(res, err.message);
  }
}

export default {
  getDesigns,
  getDesign,
  createDesign,
  updateDesign,
  deleteDesign,
  updateDesignStatus
};
