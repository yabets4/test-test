import express from 'express';
import OnboardingController from './onboarding.controller.js';
import { uploadCompanyProfile, uploadPaymentProof } from '../../../middleware/multer.middleware.js';

const r = express.Router();

// Public start
r.post('/start', OnboardingController.start);

// Steps
const cpUpload = uploadCompanyProfile.fields([
    { name: 'companyLogo', maxCount: 1 },
    { name: 'tinDocument', maxCount: 1 },
    { name: 'businessLicense', maxCount: 1 },
    { name: 'tradeLicense', maxCount: 1 },
]);

// Step Routes
r.put('/:companyId/profile', cpUpload, OnboardingController.updateProfile);
r.post('/:companyId/locations', OnboardingController.saveLocations);
r.post('/:companyId/users', OnboardingController.createUsers);
r.post('/:companyId/plan', OnboardingController.selectPlan);
r.post('/:companyId/payment', uploadPaymentProof.single('paymentProof'), OnboardingController.initiatePayment); // Wraps payment logic
r.post('/:companyId/finalize', OnboardingController.finalize);
r.get('/:companyId/status', OnboardingController.getStatus);

export default r;
