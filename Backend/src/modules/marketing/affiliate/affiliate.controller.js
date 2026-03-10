import { AffiliateService } from "./affiliate.service.js";
import { ok, created, badRequest, internal } from "../../../utils/apiResponse.js";

export const AffiliateController = {
    async list(req, res) {
        try {
            const { companyID } = req.auth;
            const data = await AffiliateService.listAffiliates(companyID);
            return ok(res, data);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async get(req, res) {
        try {
            const { companyID } = req.auth;
            const { id } = req.params;
            if (isNaN(id) || id === 'new') {
                return res.status(404).json({ success: false, message: "Invalid Affiliate ID" });
            }
            const data = await AffiliateService.getAffiliateDetails(companyID, id);
            return ok(res, data);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async create(req, res) {
        try {
            const { companyID } = req.auth;
            const data = await AffiliateService.registerAffiliate(companyID, req.body);
            return created(res, data);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async update(req, res) {
        try {
            const { companyID } = req.auth;
            const { id } = req.params;
            if (isNaN(id) || id === 'new') {
                return badRequest(res, "Invalid Affiliate ID");
            }
            const data = await AffiliateService.updateAffiliate(companyID, id, req.body);
            return ok(res, data);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async addRule(req, res) {
        try {
            const { companyID } = req.auth;
            const data = await AffiliateService.addRule(companyID, req.body);
            return created(res, data);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async getCommissions(req, res) {
        try {
            const { companyID } = req.auth;
            const { id } = req.params;
            if (isNaN(id) || id === 'new') return ok(res, {});
            const data = await AffiliateService.getAffiliateStats(companyID, id);
            return ok(res, data);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async requestPayout(req, res) {
        try {
            const { companyID } = req.auth;
            const { id } = req.params;
            if (isNaN(id) || id === 'new') return badRequest(res, "Invalid Affiliate ID");
            const data = await AffiliateService.requestPayout(companyID, id, req.body.amount);
            return created(res, data);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async listPayouts(req, res) {
        try {
            const { companyID } = req.auth;
            const { id } = req.params;
            if (isNaN(id) || id === 'new') return ok(res, []);
            const data = await AffiliateService.listPayouts(companyID, id);
            return ok(res, data);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async getGlobalStats(req, res) {
        try {
            const { companyID } = req.auth;
            const data = await AffiliateService.getGlobalStats(companyID);
            return ok(res, data);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async getLedger(req, res) {
        try {
            const { companyID } = req.auth;
            const { id } = req.params;
            const data = await AffiliateService.getAffiliateDetails(companyID, id); // Details already includes ledger
            return ok(res, data.ledger);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    // Tier Management
    async listTiers(req, res) {
        try {
            const { companyID } = req.auth;
            const data = await AffiliateService.getTiers(companyID);
            return ok(res, data);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async createTier(req, res) {
        try {
            const { companyID } = req.auth;
            const data = await AffiliateService.createTier(companyID, req.body);
            return created(res, data);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async updateTier(req, res) {
        try {
            const { companyID } = req.auth;
            const { id } = req.params;
            const data = await AffiliateService.updateTier(companyID, id, req.body);
            return ok(res, data);
        } catch (err) {
            return badRequest(res, err.message);
        }
    },

    async deleteTier(req, res) {
        try {
            const { companyID } = req.auth;
            const { id } = req.params;
            await AffiliateService.deleteTier(companyID, id);
            return ok(res, { success: true });
        } catch (err) {
            return badRequest(res, err.message);
        }
    }
};
