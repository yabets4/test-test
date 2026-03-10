import { Router } from "express";
import {
    getReferrals,
    createReferral,
    approveReferral,
    getLoyalty,
    getReferralSummary,
    getLoyaltyTiers,
    upsertLoyaltyTier,
    getAllTransactions,
    issuePoints
} from "./referral.controller.js";
import permission from "../../../middleware/permission.middleware.js";

const r = Router();

const canRead = permission(['marketing.referrals.read', 'marketing.referrals.manage']);
const canManage = permission('marketing.referrals.manage');

r.get("/", canRead, getReferrals);
r.get("/summary", canRead, getReferralSummary);
r.post("/", canManage, createReferral);
r.post("/:id/approve", canManage, approveReferral);
r.get("/tiers", canRead, getLoyaltyTiers);
r.post("/tiers", canManage, upsertLoyaltyTier);
r.get("/transactions/all", canRead, getAllTransactions);
r.post("/loyalty/issue", canManage, issuePoints);
r.get("/loyalty/:customerId", canRead, getLoyalty);

export default r;
