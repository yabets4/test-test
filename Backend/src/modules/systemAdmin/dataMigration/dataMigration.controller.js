import CompanyService from './dataMigration.service.js';
import { ok, created, noContent, notFound } from '../../../utils/apiResponse.js';

export default class DataMigration {
  // CREATE, GET, etc...

  static async listBackups(req, res, next) {
    try {
      const data = await CompanyService.listBackups();
      return ok(res, data);
    } catch (e) {
      next(e);
    }
  }

  static async createBackup(req, res, next) {
    try {
      const data = await CompanyService.createBackup();
      return created(res, data);
    } catch (e) {
      next(e);
    }
  }

  static async downloadBackup(req, res, next) {
    try {
      const { id } = req.params;
      const filePath = await CompanyService.getBackupFilePath(id);
      if (!filePath) return res.status(404).json({ error: 'Backup file not found on disk' });

      res.download(filePath);
    } catch (e) {
      next(e);
    }
  }

  // --- Data migration / export ---
  static async exportCompanyData(req, res, next) {
    try {
      const { company_name, format = 'zip' } = req.body;
      if (!company_name) return res.status(400).json({ error: 'company_name is required' });

      const fileBuffer = await CompanyService.exportCompanyData(company_name, format);

      // Set headers for download
      let mimeType = 'application/zip';
      let fileExt = 'zip';

      if (format === 'pdf') {
        mimeType = 'application/pdf';
        fileExt = 'pdf';
      } else if (format === 'csv') {
        mimeType = 'text/csv';
        fileExt = 'csv';
      }

      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${company_name}_bridge_export.${fileExt}"`);
      res.send(fileBuffer);

    } catch (e) {
      next(e);
    }
  }
}
