import CompanyProfileModel from './companyProfile.model.js';

const model = new CompanyProfileModel();

export default {
  listCompanies: (opts) => model.findCompanies(opts),
  getCompany: (id) => model.findCompanyById(id),
  createCompany: (data) => model.createCompany(data),
  updateCompany: (id, data) => model.updateCompany(id, data),
  deleteCompany: (id) => model.deleteCompany(id),

  // --- Status ---
  activateCompany: (id, extraData) => model.activate(id, extraData),
  suspendCompany: (id) => model.suspend(id),
  deactivateCompany: (id) => model.deactivate(id),
  setTrialCompany: (id, extraData) => model.trial(id, extraData),
};
