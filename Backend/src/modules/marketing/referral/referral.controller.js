import { ReferralService } from "./referral.service.js";
import { ok, badRequest, notFound } from "../../../utils/apiResponse.js";

export async function getReferrals(req, res) {
    try {
        const { companyID } = req.auth;
        const referrals = await ReferralService.list(companyID);
        return ok(res, referrals);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function createReferral(req, res) {
    try {
        const { companyID } = req.auth;
        const referral = await ReferralService.create(companyID, req.body);
        return ok(res, referral);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function approveReferral(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const { referred_id } = req.body;
        const updated = await ReferralService.convertReferral(companyID, id, referred_id);
        return ok(res, updated);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function getLoyalty(req, res) {
    try {
        const { companyID } = req.auth;
        const { customerId } = req.params;
        const balance = await ReferralService.getLoyaltyBalance(companyID, customerId);
        const transactions = await ReferralService.getLoyaltyTransactions(companyID, customerId);
        return ok(res, { balance, transactions });
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function getReferralSummary(req, res) {
    try {
        const { companyID } = req.auth;
        const summary = await ReferralService.getSummary(companyID);
        return ok(res, summary);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function getLoyaltyTiers(req, res) {
    try {
        const { companyID } = req.auth;
        const tiers = await ReferralService.getTiers(companyID);
        return ok(res, tiers);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function upsertLoyaltyTier(req, res) {
    try {
        const { companyID } = req.auth;
        const tier = await ReferralService.updateTier(companyID, req.body);
        return ok(res, tier);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function getAllTransactions(req, res) {
    try {
        const { companyID } = req.auth;
        const transactions = await ReferralService.listAllTransactions(companyID);
        return ok(res, transactions);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function issuePoints(req, res) {
    try {
        const { companyID } = req.auth;
        const transaction = await ReferralService.issuePoints(companyID, req.body);
        return ok(res, transaction);
    } catch (err) {
        return badRequest(res, err.message);
    }
}
