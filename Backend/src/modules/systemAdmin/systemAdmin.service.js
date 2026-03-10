import SystemAdminModel from './systemAdmin.model.js';
import bcrypt from 'bcryptjs';
import { default as security } from '../../config/security.config.js';
import PaymentsModel from './payments/payments.model.js';
import monitoringService from './monitoring/monitoring.service.js';

const model = new SystemAdminModel();
const paymentModel = new PaymentsModel();

export default {
  // --- Dashboard ---
  getDashboardStats: async () => {
    const stats = await model.getDashboardStats();
    const health = await monitoringService.fetchSystemHealth();
    return {
      ...stats,
      systemHealth: 'Operational', // Default for now, can be derived from health
      alerts: 0, // Placeholder
    };
  },

  // --- Users ---
  listUsers: (opts) => model.findUsers(opts),
  getUser: (id) => model.findUserById(id),
  createUser: async (data) => {
    // Directly store the password without hashing
    return model.createUser({ ...data, password_hash: data.password });
  }
  ,
  updateUser: (id, data) => model.updateUser(id, data),
  removeUser: (id) => model.removeUser(id),

  // --- Pricing Tiers ---
  listPricingTiers: () => model.findPricingTiers(),
  getPricingTier: (id) => model.findPricingTierById(id),
  createPricingTier: (data) => model.createPricingTier(data),
  updatePricingTier: (id, data) => model.updatePricingTier(id, data),
  removePricingTier: (id) => model.removePricingTier(id),

  // --- Pricing Features ---
  listPricingFeatures: (tierId) => model.findPricingFeatures(tierId),
  createPricingFeature: (data) => model.createPricingFeature(data),
  updatePricingFeature: (id, data) => model.updatePricingFeature(id, data),
  removePricingFeature: (id) => model.removePricingFeature(id),

  // --- Company Profiles ---
  createCompanyProfile: async (data) => {
    return model.createCompanyProfile(data);
  },
  getCompanyProfile: async (id) => model.getCompanyProfile(id),
  updateCompanyProfile: async (id, data) => model.updateCompanyProfile(id, data),
  removeCompanyProfile: async (id) => model.removeCompanyProfile(id),

  // --- Locations ---
  createLocations: async (companyId, locations) => model.createLocations(companyId, locations),
  getLocations: async (companyId) => model.getLocations(companyId),

  // --- Payments ---
  createPayment: async (companyId, data) => paymentModel.createPayment(companyId, data),
  updatePayment: async (id, data) => paymentModel.updatePayment(id, data),
  getPaymentsByCompany: async (companyId) => paymentModel.getPaymentsByCompany(companyId),

  // --- Tenant Users ---
  createTenantUsersTable: async (tableName) => model.createTenantUsersTable(tableName),
  createTenantUsers: async (tableName, users) => model.createTenantUsers(tableName, users),
};
