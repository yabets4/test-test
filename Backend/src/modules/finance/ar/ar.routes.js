import { Router } from 'express';
import { createInvoice, listInvoices, getInvoice, addPayment } from './ar.controller.js';
import { CheckTierLimit } from '../../../middleware/checkTierLimit.middleware.js';
import { uploadArInvoiceAttachments } from '../../../middleware/multer.middleware.js';

import permission from '../../../middleware/permission.middleware.js';

const r = Router();

const canRead = permission(['finance.ar.read.all', 'finance.read.all']);
const canCreate = permission(['finance.ar.create', 'finance.create']);
const canUpdate = permission(['finance.ar.update', 'finance.update']);

import validate from '../../../middleware/validate.middleware.js';
import { createInvoiceSchema, recordPaymentSchema } from './ar.validation.js';

r.get('/', canRead, listInvoices);
r.get('/:id', canRead, getInvoice);
r.post('/', canCreate, uploadArInvoiceAttachments.array('attachments', 10), (req, res, next) => {
    if (req.body.lines && typeof req.body.lines === 'string') {
        try {
            req.body.lines = JSON.parse(req.body.lines);
        } catch (e) {
            return res.status(400).json({ message: 'Invalid JSON format for lines' });
        }
    }
    next();
}, validate(createInvoiceSchema), CheckTierLimit('ar_invoices'), createInvoice);

r.post('/:id/payments', canUpdate, validate(recordPaymentSchema), addPayment);

export default r;
