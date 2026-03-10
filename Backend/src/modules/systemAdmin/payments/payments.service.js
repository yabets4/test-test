import PaymentsModel from './payments.model.js';
import pool from '../../../loaders/db.loader.js';
import telebirrService from '../../payment/telebirr/telebirr.service.js';
import CompanyProfileService from '../companyProfile/companyProfile.service.js';
import { clearSubscriptionCache } from '../../../middleware/checkSubscriptionStatus.middleware.js';

const model = new PaymentsModel();

export default {
  /**
   * Intiates a payment request (Public/Guest).
   * Calculates the amount server-side based on the selected tier.
   */
  initiatePublicPayment: async (data) => {
    const { billing_contact_name, billing_email, billing_address, payment_method, pricing_tier_id } = data;

    // 1. Fetch current price
    const tierRes = await pool.query(
      `SELECT * FROM pricing_tier_versions WHERE tier_id = $1 ORDER BY version DESC LIMIT 1`,
      [pricing_tier_id]
    );

    if (tierRes.rows.length === 0) throw new Error('Invalid pricing tier selected.');

    const tierVersion = tierRes.rows[0];
    const amount = tierVersion.monthly_price;
    const currency = 'ETB';

    // 2. Create Payment Record (Pending/Initiated) - companyId is null for guest
    const payment = await model.createPayment(null, {
      billing_contact_name,
      billing_email,
      billing_address,
      payment_method,
      status: payment_method === 'Telebirr' ? 'initiated' : 'pending',
      amount,
      currency,
      pricing_tier_id,
      pricing_version: tierVersion.version,
      duration_months: 1
    });

    let gatewayData = null;
    if (payment_method === 'Telebirr') {
      const title = `Subscription ${tierVersion.tier_id}`;
      gatewayData = await telebirrService.createOrder(title, amount);
    }

    return { payment, tier: tierRes.rows[0], gatewayData };
  },

  /**
   * Intiates a payment request (Authenticated).
   */
  initiatePayment: async (companyId, data) => {
    const { billing_contact_name, billing_email, billing_address, payment_method, pricing_tier_id } = data;

    // 1. Fetch current price
    const tierRes = await pool.query(
      `SELECT * FROM pricing_tier_versions WHERE tier_id = $1 ORDER BY version DESC LIMIT 1`,
      [pricing_tier_id]
    );

    if (tierRes.rows.length === 0) {
      throw new Error('Invalid pricing tier selected.');
    }

    const tierVersion = tierRes.rows[0];
    const amount = tierVersion.monthly_price;
    const currency = 'ETB';

    // 2. Create Payment Record
    const payment = await model.createPayment(companyId, {
      billing_contact_name,
      billing_email,
      billing_address,
      payment_method, // 'Telebirr' or 'Bank Transfer'
      status: payment_method === 'Telebirr' ? 'initiated' : 'pending',
      amount,
      currency,
      pricing_tier_id,
      pricing_version: tierVersion.version,
      duration_months: 1
    });

    let gatewayData = null;
    if (payment_method === 'Telebirr') {
      const title = `Subscription ${tierVersion.tier_id}`;
      // Call Telebirr Service to generate raw request
      gatewayData = await telebirrService.createOrder(title, amount);

      // Update transaction reference if needed (e.g. merchant order id)
      // Telebirr service generates one, ideally we should pass payment.id or UUID as merch_order_id.
      // For now, we return the raw string.
    }

    return { payment, tier: tierRes.rows[0], gatewayData };
  },

  uploadTransferEvidence: async (paymentId, proofUrl) => {
    return await model.updatePaymentEvidence(paymentId, proofUrl);
  },

  verifyBankPayment: async (paymentId, adminId, action, reason, transaction_reference) => {
    const payment = await model.getPaymentById(paymentId);
    if (!payment) throw new Error("Payment not found");

    if (action === 'approve') {
      const startsAt = new Date();
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + payment.duration_months);

      const confirmedPayment = await model.updatePaymentStatus(paymentId, 'confirmed', {
        starts_at: startsAt,
        expires_at: expiresAt,
        reviewed_by: adminId,
        transaction_reference
      });

      // Propagate expiry to company profile if companyId exists
      if (payment.company_id) {
        await CompanyProfileService.activateCompany(payment.company_id, {
          subscription_expires_at: expiresAt
        });
        clearSubscriptionCache(payment.company_id);
      }

      return confirmedPayment;
    } else if (action === 'reject') {
      return await model.updatePaymentStatus(paymentId, 'rejected', {
        reviewed_by: adminId,
        rejection_reason: reason
      });
    }
  },

  createPayment: (companyId, paymentData) =>
    model.createPayment(companyId, paymentData),

  getPaymentsByCompany: (companyId) =>
    model.getPaymentsByCompany(companyId),

  getPaymentById: (paymentId) =>
    model.getPaymentById(paymentId),

  getPendingPayments: () => model.getPendingPayments(),
};
