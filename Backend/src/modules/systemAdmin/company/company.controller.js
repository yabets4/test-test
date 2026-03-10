import CompanyService from './company.service.js';
import path from 'path';

// Helper to convert saved filesystem path to public /uploads URL
const buildPublicUrl = (req, file) => {
  if (!file || !file.path) return null;
  const normalized = file.path.split(path.sep).join('/');
  const uploadsIndex = normalized.indexOf('/uploads');
  const publicPath = uploadsIndex !== -1 ? normalized.slice(uploadsIndex) : `/uploads/${path.basename(normalized)}`;
  return `${req.protocol}://${req.get('host')}${publicPath}`;
};

export default class Controller {
  // CREATE
  static async onboard(req, res) {
    try {
      const files = req.files || {};
      const formData = {
        ...req.body,
        company_logo: buildPublicUrl(req, files.companyLogo ? files.companyLogo[0] : null),
        tin_document: buildPublicUrl(req, files.tinDocument ? files.tinDocument[0] : null),
        business_license: buildPublicUrl(req, files.businessLicense ? files.businessLicense[0] : null),
        trade_license: buildPublicUrl(req, files.tradeLicense ? files.tradeLicense[0] : null),
      };
      const result = await CompanyService.onboardCompany(formData);
      res.status(201).json(result);
    } catch (err) {
      console.error(err);
      res.status(500).send(err.message || 'Failed to onboard company');
    }
  }

  // READ ALL
  static async getAll(req, res) {
    try {
      const companies = await CompanyService.getAllCompanies();
      res.status(200).json(companies);
    } catch (err) {
      console.error(err);
      res.status(500).send(err.message || 'Failed to fetch companies');
    }
  }

  // READ ONE
  static async getOne(req, res) {
    try {
      const company = await CompanyService.getCompanyById(req.params.company_id);
      // Normalize any filesystem paths to public URLs before returning
      if (company) {
        const tryConvert = (val) => {
          if (!val) return val;
          if (typeof val !== 'string') return val;
          if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/uploads')) return val;
          return buildPublicUrl(req, { path: val });
        };
        company.company_logo = tryConvert(company.company_logo);
        company.tin_document = tryConvert(company.tin_document);
        company.business_license = tryConvert(company.business_license);
        company.trade_license = tryConvert(company.trade_license);
      }
      res.status(200).json(company);
    } catch (err) {
      console.error(err);
      res.status(500).send(err.message || 'Failed to fetch company');
    }
  }

  // UPDATE
  static async update(req, res) {
    try {
      const files = req.files || {};
      const formData = {
        ...req.body,
        company_logo: buildPublicUrl(req, files.companyLogo ? files.companyLogo[0] : null) || undefined,
        tin_document: buildPublicUrl(req, files.tinDocument ? files.tinDocument[0] : null) || undefined,
        business_license: buildPublicUrl(req, files.businessLicense ? files.businessLicense[0] : null) || undefined,
        trade_license: buildPublicUrl(req, files.tradeLicense ? files.tradeLicense[0] : null) || undefined,
      };
      const updated = await CompanyService.updateCompany(req.params.company_id, formData);
      res.status(200).json(updated);
    } catch (err) {
      console.error(err);
      res.status(500).send(err.message || 'Failed to update company');
    }
  }

  // DELETE
  static async delete(req, res) {
    try {
      await CompanyService.deleteCompany(req.params.company_id);
      res.status(200).json({ message: 'Company deleted successfully' });
    } catch (err) {
      console.error(err);
      res.status(500).send(err.message || 'Failed to delete company');
    }
  }

  static async getDetails(req, res) {
    try {
      const details = await CompanyService.getFullTenantDetails(req.params.company_id);
      // Convert any stored filesystem paths to public URLs
      if (details && details.companyProfile) {
        const cp = details.companyProfile;
        const tryConvert = (val) => {
          if (!val) return val;
          if (typeof val !== 'string') return val;
          if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/uploads')) return val;
          return buildPublicUrl(req, { path: val });
        };
        cp.companyLogo = tryConvert(cp.companyLogo);
        // Also convert profiles history entries if present
        if (Array.isArray(details.profiles)) {
          details.profiles = details.profiles.map((p) => ({
            ...p,
            company_logo: tryConvert(p.company_logo),
            tin_document: tryConvert(p.tin_document),
            business_license: tryConvert(p.business_license),
            trade_license: tryConvert(p.trade_license),
          }));
        }
      }
      res.status(200).json(details);
    } catch (err) {
      console.error(err);
      res.status(500).send(err.message || 'Failed to fetch consolidated tenant details');
    }
  }
}
