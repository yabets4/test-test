import CompanyModel from './company.model.js';
import UsageMetricsModel from '../usageMetrics/usageMetrics.model.js';
import PricingTierModel from '../pricingTier/pricingTier.model.js';
import pool from '../../../loaders/db.loader.js';

export default class CompanyService {
  static async onboardCompany(formData) {
    const company = await CompanyModel.createCompany(formData);

    const owner = await CompanyModel.createUser({
      company_id: company.company_id,
      name: formData.owner_name,
      email: formData.owner_email,
      phone: formData.owner_phone,
      password: formData.owner_password,
      role: 'owner',
    });

    const subAdmin = await CompanyModel.createUser({
      company_id: company.company_id,
      name: formData.sub_admin_name,
      email: formData.sub_admin_email,
      phone: formData.sub_admin_phone,
      password: formData.sub_admin_password,
      role: 'sub_admin',
    });

    let payment = null;
    if (formData.billing_email) {
      payment = await CompanyModel.createPayment({
        company_id: company.company_id,
        billing_contact_name: formData.billing_contact_name,
        billing_email: formData.billing_email,
        billing_address: formData.billing_address,
        payment_method: formData.payment_method,
        payment_details: formData.payment_details,
      });
    }

    let locations = [];
    if (formData.locations && formData.locations.length > 0) {
      locations = await CompanyModel.createLocations(company.company_id, formData.locations);
    }

    return { company, users: [owner, subAdmin], payment, locations };
  }

  static async getAllCompanies() {
    return CompanyModel.fetchAllCompanies();
  }

  static async getCompanyById(company_id) {
    return CompanyModel.fetchCompanyById(company_id);
  }

  static async updateCompany(company_id, data) {
    return CompanyModel.updateCompany(company_id, data);
  }

  static async deleteCompany(company_id) {
    return CompanyModel.deleteCompany(company_id);
  }

  static async getFullTenantDetails(company_id) {
    // 1. Fetch Basic Profile & history
    const historyRes = await pool.query(
      'SELECT * FROM company_profiles WHERE company_id=$1 ORDER BY created_at DESC',
      [company_id]
    );
    const profiles = historyRes.rows;
    const currentProfile = profiles[0];

    if (!currentProfile) {
      throw new Error('Tenant profile not found');
    }

    // 2. Fetch Usage Metrics
    const usageMetricsModel = new UsageMetricsModel();
    const usage = await usageMetricsModel.getCompanyUsageMetrics(company_id);

    // 3. Fetch Pricing Tier Info
    let subscription = { pricingTier: currentProfile.pricing_tier, includedFeatures: [], limits: { users: 0 } };
    if (currentProfile.pricing_tier) {
      const tier = await PricingTierModel.fetchPricingTierById(currentProfile.pricing_tier);
      if (tier) {
        subscription = {
          pricingTier: tier.name,
          includedFeatures: [], // Features can be added if we have a features table link
          limits: { users: tier.included_users }
        };
      }
    }

    // 4. Fetch Payment Info
    const paymentRes = await pool.query(
      'SELECT * FROM payments WHERE company_id=$1 ORDER BY created_at DESC LIMIT 1',
      [company_id]
    );
    const payment = paymentRes.rows[0] || {};

    // 5. Fetch Marketing & Scale Metrics
    const marketing = await CompanyModel.fetchMarketingMetrics(company_id);
    const locationCount = await CompanyModel.fetchLocationCount(company_id);
    const invoices = await CompanyModel.fetchLatestInvoices(company_id);
    const risk = await CompanyModel.fetchRiskScore(company_id);

    // 6. Fetch Key Users (Owner/Sub-Admin)
    const users = await CompanyModel.fetchCompanyUsers(company_id);

    return {
      companyProfile: {
        legalName: currentProfile.legal_name,
        registrationNumber: currentProfile.registration_number,
        physicalAddress: currentProfile.physical_address,
        defaultCurrency: currentProfile.default_currency,
        companyName: currentProfile.company_name,
        companyLogo: currentProfile.company_logo,
        tinDocument: currentProfile.tin_document,
        businessLicense: currentProfile.business_license,
        tradeLicense: currentProfile.trade_license,
        status: currentProfile.status,
        updatedAt: currentProfile.updated_at,
        industry: currentProfile.industry,
        businessModel: currentProfile.business_model
      },
      profiles, // History
      subscription,
      paymentSetup: {
        billingContactName: payment.billing_contact_name,
        billingEmail: payment.billing_email,
        billingAddress: payment.billing_address,
        preferredPaymentMethod: payment.payment_method,
        paymentDetails: payment.payment_details
      },
      usage,
      marketing: {
        ...marketing,
        locationCount
      },
      invoices,
      risk,
      users // Owner/Sub-Admin
    };
  }
}
