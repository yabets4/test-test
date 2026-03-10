import { Router } from 'express';
import {
    getAllPaymentTerms,
    getPaymentTermById,
    createPaymentTerm,
    updatePaymentTerm,
    deletePaymentTerm,
    getAllDeliveryTerms,
    getDeliveryTermById,
    createDeliveryTerm,
    updateDeliveryTerm,
    deleteDeliveryTerm
} from './terms.controller.js';

const r = Router();

// ==================== PAYMENT TERMS ROUTES ====================
r.get('/payment-terms', getAllPaymentTerms);
r.get('/payment-terms/:id', getPaymentTermById);
r.post('/payment-terms', createPaymentTerm);
r.put('/payment-terms/:id', updatePaymentTerm);
r.delete('/payment-terms/:id', deletePaymentTerm);

// ==================== DELIVERY TERMS ROUTES ====================
r.get('/delivery-terms', getAllDeliveryTerms);
r.get('/delivery-terms/:id', getDeliveryTermById);
r.post('/delivery-terms', createDeliveryTerm);
r.put('/delivery-terms/:id', updateDeliveryTerm);
r.delete('/delivery-terms/:id', deleteDeliveryTerm);

export default r;

