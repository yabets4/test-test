import { Router } from 'express';
import PaymentsController from './payments.controller.js';
import { uploadPaymentProof } from '../../../middleware/multer.middleware.js';
import auth from '../../../middleware/auth.middleware.js';
import permission from '../../../middleware/permission.middleware.js';

const r = Router();

// /api/tenant/sa/payments (Mounted path)

r.post('/initiate', PaymentsController.initiatePayment);
r.post('/:id/upload-evidence', uploadPaymentProof.single('file'), PaymentsController.uploadEvidence);

// Admin-only: verify/approve/reject a payment (requires super_admin permission)
r.post('/:id/verify', auth(true), permission('super_admin'), PaymentsController.verifyPayment);

// Admin-only: list all pending payments (requires super_admin permission)
r.get('/pending', auth(true), permission('super_admin'), PaymentsController.getPendingPayments);

r.post('/:companyId', PaymentsController.createPayment); // Legacy/Manual fallback
r.get('/company/:companyId', PaymentsController.getPaymentsByCompany);
r.get('/:id', PaymentsController.getPaymentById);

export default r;
