import { BOMModel } from './bom.model.js';
import BOMRulesEngine from './bom.rules.engine.js';
import PDFDocument from 'pdfkit';

export const BOMService = {
  async list(companyId, productId = null) {
    return await BOMModel.findAll(companyId, productId);
  },

  async get(companyId, bomId) {
    return await BOMModel.findById(companyId, bomId);
  },

  async create(companyId, data) {
    const required = ['name'];
    const missing = required.filter(f => !data[f]);
    if (missing.length) throw new Error(`Missing required fields: ${missing.join(', ')}`);
    return await BOMModel.insert(companyId, data);
  },

  async update(companyId, bomId, data) {
    return await BOMModel.update(companyId, bomId, data);
  },

  async delete(companyId, bomId) {
    const deleted = await BOMModel.delete(companyId, bomId);
    if (!deleted) throw new Error('BOM not found');
    return true;
  }
  ,

  // Dynamic BOM rules service
  async listRules(companyId, productId) {
    return await BOMModel.findRules(companyId, productId);
  },

  async getRule(companyId, ruleId) {
    return await BOMModel.findRuleById(companyId, ruleId);
  },

  async createRule(companyId, data) {
    return await BOMModel.insertRule(companyId, data);
  },

  async updateRule(companyId, ruleId, data) {
    return await BOMModel.updateRule(companyId, ruleId, data);
  },

  async deleteRule(companyId, ruleId) {
    return await BOMModel.deleteRule(companyId, ruleId);
  },

  async getInfo(companyId) {
    return await BOMModel.getInfo(companyId);
  },

  async resolveComponents(companyId, productId, inputData = {}) {
    // 1. Get primary BOM
    const boms = await BOMModel.findAll(companyId, productId);
    if (!boms || boms.length === 0) return [];

    // Use the most recent BOM
    const bom = await BOMModel.findById(companyId, boms[0].bom_id);
    const baseComponents = bom.components || [];

    // 2. Get active dynamic rules
    const rules = await BOMModel.findRules(companyId, productId);
    const activeRules = rules.filter(r => r.status === 'Active');

    // 3. Apply rules via engine
    const finalComponents = BOMRulesEngine.apply(activeRules, baseComponents, inputData);
    return finalComponents;
  },

  async generatePDF(companyId, bomId) {
    const bom = await BOMModel.findById(companyId, bomId);
    if (!bom) throw new Error('BOM not found');

    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50 });
        const chunks = [];

        doc.on('data', (c) => chunks.push(c));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        const currency = bom.defaultCurrency || 'ETB';

        /* =========================
           HEADER
        ========================== */
        doc
          .fillColor('#0f172a')
          .fontSize(26)
          .text('Technical Architecture Report', { align: 'left' });

        doc
          .moveDown(0.2)
          .fillColor('#64748b')
          .fontSize(10)
          .text(`BOM ID • ${bom.id || bom.bom_id}`)
          .text(`Generated • ${new Date().toLocaleString()}`);

        doc.moveDown(1.5);
        doc.moveTo(50, doc.y).lineTo(560, doc.y).strokeColor('#e2e8f0').stroke();
        doc.moveDown(1.5);

        /* =========================
           PRIMARY ASSET CARD
        ========================== */
        const cardY = doc.y;
        doc.rect(50, cardY, 510, 120).fill('#f8fafc');

        doc
          .fillColor('#0f172a')
          .fontSize(14)
          .text('Primary Asset Specification', 70, cardY + 15);

        doc
          .fontSize(10)
          .fillColor('#475569')
          .text(`Asset Name`, 70, cardY + 40)
          .text(`Sequence ID`, 70, cardY + 60)
          .text(`Version`, 70, cardY + 80);

        doc
          .fillColor('#0f172a')
          .text(bom.productName || 'Unlinked Asset', 200, cardY + 40)
          .text(bom.name, 200, cardY + 60)
          .text(`v${bom.version}`, 200, cardY + 80);

        doc
          .fillColor('#475569')
          .text(`Status`, 360, cardY + 40)
          .text(`Estimated Cost`, 360, cardY + 60);

        doc
          .fillColor('#0f172a')
          .text(bom.status.toUpperCase(), 450, cardY + 40)
          .fillColor('#059669')
          .text(
            `${currency} ${Number(bom.estimated_cost || bom.estimatedCost || 0).toLocaleString(undefined, {
              minimumFractionDigits: 2
            })}`,
            450,
            cardY + 60
          );

        doc.y = cardY + 140;

        /* =========================
           MATERIAL TABLE
        ========================== */
        doc
          .fillColor('#0f172a')
          .fontSize(14)
          .text('Material Composition');

        doc.moveDown(0.8);

        const tableTop = doc.y;

        doc
          .fontSize(9)
          .fillColor('#64748b')
          .text('PART', 50, tableTop)
          .text('SUPPLIER', 220, tableTop)
          .text('QTY', 350, tableTop, { width: 40, align: 'center' })
          .text('UNIT', 400, tableTop, { width: 70, align: 'right' })
          .text('TOTAL', 480, tableTop, { width: 80, align: 'right' });

        doc
          .moveTo(50, tableTop + 14)
          .lineTo(560, tableTop + 14)
          .strokeColor('#e5e7eb')
          .stroke();

        let y = tableTop + 24;

        (bom.components || []).forEach((comp) => {
          if (y > 700) {
            doc.addPage();
            y = 50;
          }

          const lineTotal = Number(comp.quantity || 0) * Number(comp.cost || 0);

          doc
            .fillColor('#0f172a')
            .fontSize(10)
            .text(comp.name, 50, y, { width: 160 });

          doc
            .fontSize(8)
            .fillColor('#94a3b8')
            .text(comp.partNumber || comp.id || 'N/A', 50, y + 12);

          doc
            .fontSize(9)
            .fillColor('#475569')
            .text(comp.supplier || comp.manufacturer || '—', 220, y);

          doc
            .text(comp.quantity.toString(), 350, y, { width: 40, align: 'center' })
            .text(`${currency} ${Number(comp.cost || 0).toLocaleString()}`, 400, y, {
              width: 70,
              align: 'right'
            });

          doc
            .fillColor('#059669')
            .text(`${currency} ${lineTotal.toLocaleString()}`, 480, y, {
              width: 80,
              align: 'right'
            });

          y += 32;
        });

        /* =========================
           SUMMARY STRIP
        ========================== */
        doc.moveDown(2);

        const sumY = doc.y;
        doc.rect(50, sumY, 510, 50).fill('#ecfeff');

        doc
          .fillColor('#0f172a')
          .fontSize(11)
          .text('Aggregate Valuation', 70, sumY + 17);

        doc
          .fontSize(20)
          .fillColor('#059669')
          .text(
            `${currency} ${Number(bom.estimated_cost || bom.estimatedCost || 0).toLocaleString()}`,
            300,
            sumY + 10,
            { width: 240, align: 'right' }
          );

        /* =========================
           FOOTER
        ========================== */
        const pageCount = doc.bufferedPageRange().count;
        for (let i = 0; i < pageCount; i++) {
          doc.switchToPage(i);
          doc
            .fontSize(8)
            .fillColor('#94a3b8')
            .text(
              `Proprietary & Confidential • Page ${i + 1} of ${pageCount}`,
              50,
              doc.page.height - 45,
              { align: 'center' }
            );
        }

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }

};
