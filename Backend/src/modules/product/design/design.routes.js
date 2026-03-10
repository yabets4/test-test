import { Router } from 'express';
import {
  getDesigns,
  getDesign,
  createDesign,
  updateDesign,
  deleteDesign,
  updateDesignStatus
} from './design.controller.js';
import { uploadProductImage } from '../../../middleware/multer.middleware.js';

import permission from '../../../middleware/permission.middleware.js';

const r = Router();

const canRead = permission(['product.designs.read.all', 'product.read.all']);
const canCreate = permission(['product.designs.create', 'product.create']);
const canUpdate = permission(['product.designs.update', 'product.update']);
const canDelete = permission(['product.designs.delete', 'product.delete']);
const canApprove = permission(['product.designs.approve', 'product.approve']);

const designUpload = uploadProductImage.fields([
  { name: 'images', maxCount: 10 },
  { name: 'ar_model', maxCount: 1 },
  { name: 'ar_model_ios', maxCount: 1 },
  { name: 'source_file', maxCount: 1 }
]);

r.get('/', canRead, getDesigns);
r.get('/:id', canRead, getDesign);

r.post('/', canCreate, designUpload, createDesign);
r.put('/:id', canUpdate, designUpload, updateDesign);
r.delete('/:id', canDelete, deleteDesign);

// approval endpoint: update status and append reviewer note
r.patch('/:id/status', canApprove, updateDesignStatus);

export default r;
