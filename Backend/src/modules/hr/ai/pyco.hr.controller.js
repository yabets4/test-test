import { PycoHRService } from './pyco.hr.service.js';

export const PycoHRController = {
    /**
     * POST /hr/ai/audit
     * Master Audit by PycoPilot
     */
    async masterAudit(req, res) {
        try {
            const companyId = req.company_id || req.body.companyId;
            const pyco = new PycoHRService(companyId);
            const report = await pyco.runPycoPilotGeneralAudit();
            res.json({ success: true, data: report });
        } catch (err) {
            console.error('[PycoHR] Audit Error:', err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

    /**
     * GET /hr/ai/align
     * Org Structure Analysis
     */
    async orgAlign(req, res) {
        try {
            const companyId = req.company_id || req.query.companyId;
            const pyco = new PycoHRService(companyId);
            const prescription = await pyco.runPycoAlign();
            res.json({ success: true, data: prescription });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    /**
     * POST /hr/ai/fit
     * Hiring Fit Analysis
     */
    async hireFit(req, res) {
        try {
            const companyId = req.company_id || req.body.companyId;
            const pyco = new PycoHRService(companyId);
            const prescription = await pyco.runPycoFit(req.body.employee_payload);
            res.json({ success: true, data: prescription });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    /**
     * GET /hr/ai/risk
     * Workforce Risk Analysis (PycoGuard)
     */
    async riskGuard(req, res) {
        try {
            const companyId = req.company_id || req.query.companyId;
            const pyco = new PycoHRService(companyId);
            const prescription = await pyco.runPycoGuard();
            res.json({ success: true, data: prescription });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    }
};

export default PycoHRController;
