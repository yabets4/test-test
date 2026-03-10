import OnboardingService from './onboarding.service.js';
import PaymentsService from '../payments/payments.service.js'; // Use Service directly

export default class OnboardingController {

    static async start(req, res) {
        try {
            // Body: { companyName }
            const { companyName } = req.body;
            if (!companyName) throw new Error("Company Name is required");

            const result = await OnboardingService.startOnboarding(companyName);
            res.status(201).json(result);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        }
    }

    static async updateProfile(req, res) {
        try {
            const { companyId } = req.params;
            const files = req.files || {};
            const formData = {
                ...req.body,
                company_logo: files.companyLogo ? files.companyLogo[0].path : undefined,
                tin_document: files.tinDocument ? files.tinDocument[0].path : undefined,
                business_license: files.businessLicense ? files.businessLicense[0].path : undefined,
                trade_license: files.tradeLicense ? files.tradeLicense[0].path : undefined,
            };

            const result = await OnboardingService.updateProfile(companyId, formData);
            res.status(200).json(result);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async saveLocations(req, res) {
        try {
            const { companyId } = req.params;
            const { locations } = req.body; // Expects array
            const result = await OnboardingService.saveLocations(companyId, locations || []);
            res.status(200).json(result);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async createUsers(req, res) {
        try {
            const { companyId } = req.params;
            // Expects { owner: {}, subAdmin: {} }
            const result = await OnboardingService.createAdminUsers(companyId, req.body);
            res.status(200).json(result);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async selectPlan(req, res) {
        try {
            const { companyId } = req.params;
            const { pricingTier } = req.body;
            const result = await OnboardingService.selectPlan(companyId, pricingTier);
            res.status(200).json(result);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    // Uses existing Payment Service logic
    static async initiatePayment(req, res) {
        try {
            // 1. Record state (Onboarding Service)
            const { companyId } = req.params;

            const file = req.file;
            const paymentData = { ...req.body };

            // 2. Initiate Payment (Payment Service)
            
            const result = await PaymentsService.initiatePayment(companyId, paymentData);

            // 3. Handle File Upload (Evidence)
            if (file && result.payment && result.payment.id) {
                await PaymentsService.uploadTransferEvidence(result.payment.id, file.path);
                // Update result to include proof_url for frontend if needed
                result.payment.proof_url = file.path;
            }

            // 4. Update Onboarding State
            // We do this *after* successful payment initiation to be sure
            if (file) paymentData.proof_url = file.path;
            await OnboardingService.initiatePayment(companyId, paymentData);

            res.status(201).json({ success: true, data: result });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        }
    }

    static async finalize(req, res) {
        try {
            const { companyId } = req.params;
            const result = await OnboardingService.finalizeOnboarding(companyId);
            res.status(200).json(result);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async getStatus(req, res) {
        try {
            const { companyId } = req.params;
            const result = await OnboardingService.getStatus(companyId);
            res.status(200).json(result);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
}
