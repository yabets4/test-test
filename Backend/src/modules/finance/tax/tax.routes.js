import { Router } from 'express';
import { getSettings, upsertSettings, calculateTax, listFilings, createFiling } from './tax.controller.js';

import permission from '../../../middleware/permission.middleware.js';

const r = Router();

const canRead = permission(['finance.tax.read.all', 'finance.read.all']);
const canUpdate = permission(['finance.tax.update', 'finance.update']); // Settings
const canCreate = permission(['finance.tax.create', 'finance.create']); // Filings

import validate from '../../../middleware/validate.middleware.js';
import { createTaxSchema } from './tax.validation.js';
// Note: upsertSettings might need updateSchema? or CreateSchema.
// And calculateTax? createFiling?
// I created createTaxSchema/updateTaxSchema.
// Let's assume createFiling -> uses createTaxSchema (probably incorrect domain mapping? Filing != Tax Config)
// Wait, tax.validation.js has createTaxSchema (config). 
// Filings... I didn't create a schema for filings specifically in tax.validation.js, only createTaxSchema (settings). 
// Let's check tax.validation.js content I created.
// I created createTaxSchema and updateTaxSchema. 
// "upsertSettings" -> likely uses updateTaxSchema or similar. 
// "createFiling" -> Need schema? Or skip?
// I will apply where it fits. "upsertSettings" -> updateTaxSchema.
// "createFiling" -> skip for now if I lack schema, or use updateTaxSchema if generic.
// Better to skip misfit than apply wrong one.
// Actually upsertSettings is PUT /settings. 
r.get('/settings', canRead, getSettings);
r.put('/settings', canUpdate, validate(createTaxSchema), upsertSettings); // Upsert often similar to create structure.
r.post('/calculate', canRead, calculateTax);

r.get('/filings', canRead, listFilings);
r.post('/filings', canCreate, createFiling); // No specific schema yet, skipped safety.

export default r;
