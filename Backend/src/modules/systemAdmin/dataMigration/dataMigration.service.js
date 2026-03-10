import CompanyModel from './dataMigration.model.js';
import { Parser as CsvParser } from 'json2csv';
import PDFDocument from 'pdfkit';
import { exec } from 'child_process';
import path from 'path';
import fs from 'fs';
import archiver from 'archiver';

const model = new CompanyModel();

export default class CompanyService {
  // ... existing methods

  static async listBackups() {
    return await model.listBackups();
  }

  static async getBackupFilePath(id) {
    const backup = await model.getBackupById(id);
    if (!backup || !backup.filename) return null;
    const filePath = path.join(process.cwd(), 'backups', backup.filename);
    return fs.existsSync(filePath) ? filePath : null;
  }

  static async createBackup() {
    return new Promise(async (resolve, reject) => {
      try {
        const backupDir = path.join(process.cwd(), 'backups');
        if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir);

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `backup-${timestamp}.sql`;
        const filePath = path.join(backupDir, filename);

        // Env vars for pg_dump
        const dumpPath = process.env.PG_DUMP_PATH || 'pg_dump';
        const dbName = process.env.DB_NAME;
        const dbUser = process.env.DB_USER || 'postgres';
        const dbHost = process.env.DB_HOST || 'localhost';
        const dbPassword = process.env.DB_PASSWORD;

        // Verify dumpPath if it's an absolute path
        if (path.isAbsolute(dumpPath) && !fs.existsSync(dumpPath)) {
          return reject(new Error(`pg_dump utility not found at path: ${dumpPath}`));
        }

        // Command: pg_dump -h host -U user -d db -f path
        const cmd = `"${dumpPath}" -h ${dbHost} -U ${dbUser} -d ${dbName} -f "${filePath}"`;
        console.log('Executing backup command:', cmd.replace(dbPassword, '****'));

        exec(cmd, { env: { ...process.env, PGPASSWORD: dbPassword } }, async (error, stdout, stderr) => {
          if (error) {
            console.error('Backup Command Failed:', stderr);
            return reject(error);
          }

          const stats = fs.statSync(filePath);
          const fileSize = (stats.size / (1024 * 1024)).toFixed(1) + ' MB';

          const record = await model.recordBackup('Completed', fileSize, filename);
          resolve(record);
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  static async exportCompanyData(company_name, format = 'zip') {
    const company = await model.getCompanyByName(company_name);
    if (!company) throw new Error('Company not found');
    const company_id = company.company_id;

    if (format === 'zip') {
      return this.exportTenantZip(company_id);
    }

    // Fallback/Legacy for single table profile export
    const companyData = company;

    if (format === 'csv') {
      const parser = new CsvParser();
      return parser.parse(companyData);
    }

    if (format === 'pdf') {
      const doc = new PDFDocument();
      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => { });

      doc.fontSize(16).text(`Company Data: ${company_name}`, { underline: true });
      doc.moveDown();

      Object.entries(companyData).forEach(([key, value]) => {
        doc.fontSize(12).text(`${key}: ${value}`);
      });

      doc.end();
      return new Promise((resolve) => {
        doc.on('end', () => resolve(Buffer.concat(chunks)));
      });
    }

    throw new Error('Invalid format');
  }

  static async exportTenantZip(company_id) {
    const tenantData = await model.getTenantData(company_id);
    const archive = archiver('zip', { zlib: { level: 9 } });
    const chunks = [];

    return new Promise((resolve, reject) => {
      archive.on('data', chunk => chunks.push(chunk));
      archive.on('error', err => reject(err));
      archive.on('end', () => resolve(Buffer.concat(chunks)));

      const parser = new CsvParser();

      // Individual CSVs for each entity
      for (const [tableName, rows] of Object.entries(tenantData)) {
        const csv = rows.length > 0 ? parser.parse(rows) : 'No data found';
        archive.append(csv, { name: `${tableName}.csv` });
      }

      archive.finalize();
    });
  }
}
