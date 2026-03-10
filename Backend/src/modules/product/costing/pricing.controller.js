import { PricingModel } from './pricing.model.js';
import { ok, badRequest, notFound } from '../../../utils/apiResponse.js';

const PricingController = {
    // Margin Rules (LEGACY - Replaced by Strategic Revenue Engine AI)
    async listMarginRules(req, res) {
        return ok(res, []);
    },

    async createMarginRule(req, res) {
        return ok(res, { message: "AI Engine handles strategy autonomously." });
    },

    async updateMarginRule(req, res) {
        return ok(res, { message: "AI Engine handles strategy autonomously." });
    },

    async deleteMarginRule(req, res) {
        return ok(res, "Rule concept deprecated.");
    },

    // Audits
    async listQuoteAudits(req, res) {
        try {
            const { companyID } = req.auth;
            const { quoteId } = req.params;
            const audits = await PricingModel.findMarginAuditsByQuote(companyID, quoteId);
            return ok(res, audits);
        } catch (error) {
            return badRequest(res, error.message);
        }
    }
};

export default PricingController;
