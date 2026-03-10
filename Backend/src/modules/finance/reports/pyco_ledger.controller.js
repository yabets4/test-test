import PycoLedgerService from './pyco_ledger.service.js';

export const PycoLedgerController = {
    async getLedgerContext(req, res, next) {
        try {
            const companyId = req.user.companyId || req.companyId;
            const { periodStart, periodEnd } = req.query;
            const data = await PycoLedgerService.buildLedgerContext(companyId, periodStart, periodEnd);
            res.json(data);
        } catch (err) {
            next(err);
        }
    },

    async getFinancialReport(req, res, next) {
        try {
            const companyId = req.user.companyId || req.companyId;
            const { periodStart, periodEnd } = req.body;
            const report = await PycoLedgerService.generateFinancialReport(companyId, periodStart, periodEnd);
            res.json({ report });
        } catch (err) {
            next(err);
        }
    },

    async getStrategicAdvice(req, res, next) {
        try {
            const companyId = req.user.companyId || req.companyId;
            const advice = await PycoLedgerService.generateStrategicAdvice(companyId);
            res.json({ advice });
        } catch (err) {
            next(err);
        }
    },

    async getRiskAnalysis(req, res, next) {
        try {
            const companyId = req.user.companyId || req.companyId;
            const analysis = await PycoLedgerService.generateRiskAnalysis(companyId);
            res.json({ analysis });
        } catch (err) {
            next(err);
        }
    }
};

export default PycoLedgerController;
