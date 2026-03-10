import paymentService from './payments.service.js';
import path from 'path';

// Helper to convert saved filesystem path to public /uploads URL
const buildPublicUrl = (req, filePath) => {
  if (!filePath) return null;
  // If already a full URL or starts with /uploads, return as-is (but prefix host if needed)
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) return filePath;
  const normalized = ('' + filePath).split(path.sep).join('/');
  const uploadsIndex = normalized.indexOf('/uploads');
  const publicPath = uploadsIndex !== -1 ? normalized.slice(uploadsIndex) : `/uploads/${path.basename(normalized)}`;
  return `${req.protocol}://${req.get('host')}${publicPath}`;
};

export default {
  initiatePublicPayment: async (req, res) => {
    try {
      // No req.user authentication needed
      const result = await paymentService.initiatePublicPayment(req.body);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  initiatePayment: async (req, res) => {
    try {
      // req.auth is populated by authenticateJWT
      const { companyID } = req.auth;
      const result = await paymentService.initiatePayment(companyID, req.body);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  createPayment: async (req, res) => {
    try {
      const { companyId } = req.params;
      // Use initiatePayment logic but with the explicit companyId from params (created in prev step)
      // We reusing initiatePayment service method because it handles price calc and creation.

      const paymentData = {
        ...req.body, pricing_tier_id: req.body.pricing_tier // map frontend 'pricing_tier' to 'pricing_tier_id' if needed or assume consistent
      };

      // Note: useOnboardingForm sends: pricing_tier (string/id), paymentMethod, billing info.
      // We need to ensure initiatePayment service handles the keys sent by frontend.
      // Frontend (useOnboardingForm) sends: pricing_tier, payment_method, etc.

      // Let's rely on paymentService.initiatePayment which expects:
      // { billing_contact_name, billing_email, billing_address, payment_method, pricing_tier_id }

      // Mapping:
      const data = {
        ...req.body,
        pricing_tier_id: req.body.pricing_tier // Frontend sends 'pricing_tier'
      };

      const result = await paymentService.initiatePayment(companyId, data);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  uploadEvidence: async (req, res) => {
    try {
      const { id } = req.params;
      // req.file is populated by multer middleware
      if (!req.file) return res.status(400).json({ message: "No file uploaded" });

      const proofUrl = `/uploads/payments/${req.file.filename}`;
      const payment = await paymentService.uploadTransferEvidence(id, proofUrl);
      res.json({ success: true, data: payment });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  verifyPayment: async (req, res) => {
    try {
      const { id } = req.params;
      const { action, reason, transaction_reference } = req.body; // action: 'approve' | 'reject'
      // Admin ID from req.auth.user (sub)
      const adminId = req.auth.user;

      const payment = await paymentService.verifyBankPayment(id, adminId, action, reason, transaction_reference);
      res.json({ success: true, data: payment });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getPaymentsByCompany: async (req, res) => {
    try {
      const { company_id } = req.params;
      const payments = await paymentService.getPaymentsByCompany(company_id);
      res.status(200).json({ success: true, data: payments });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getPaymentById: async (req, res) => {
    try {
      const { id } = req.params;
      const payment = await paymentService.getPaymentById(id);
      if (!payment) {
        return res.status(404).json({ success: false, message: 'Payment not found' });
      }
      // Convert proof_url to public URL if needed
      payment.proof_url = buildPublicUrl(req, payment.proof_url);
      res.status(200).json({ success: true, data: payment });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getPendingPayments: async (req, res) => {
    try {
      const payments = await paymentService.getPendingPayments();
      // Convert proof_url (filesystem paths) to public URLs when necessary
      const converted = payments.map((p) => ({
        ...p,
        proof_url: buildPublicUrl(req, p.proof_url)
      }));
      res.status(200).json({ success: true, data: converted });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};
