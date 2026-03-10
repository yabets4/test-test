import { Router } from "express";
import campaignRoutes from "./campaign/campaign.routes.js";
import segmentRoutes from "./segment/segment.routes.js";
import automationRoutes from "./automation/automation.routes.js";
import referralRoutes from "./referral/referral.routes.js";
import couponRoutes from "./coupon/coupon.routes.js";
import templateRoutes from "./template/template.routes.js";
import affiliateRoutes from "./affiliate/affiliate.routes.js";
import { getMarketingStats } from "./marketing.controller.js";

import { CheckCompanyStatus, CheckModuleAccess } from '../../middleware/checkTierLimit.middleware.js';
import { requestCounter } from '../../middleware/requestCounter.middleware.js';

const r = Router();
r.use(CheckCompanyStatus, requestCounter);

r.get("/stats", CheckModuleAccess('marketing', 'dashboard'), getMarketingStats);
r.use("/campaigns", CheckModuleAccess('marketing', 'campaigns'), campaignRoutes);
r.use("/segments", CheckModuleAccess('marketing', 'segments'), segmentRoutes);
r.use("/automation", CheckModuleAccess('marketing', 'automation'), automationRoutes);
r.use("/referrals", CheckModuleAccess('marketing', 'referrals'), referralRoutes);
r.use("/coupons", CheckModuleAccess('marketing', 'coupons'), couponRoutes);
r.use("/templates", CheckModuleAccess('marketing', 'templates'), templateRoutes);
r.use("/affiliates", CheckModuleAccess('marketing', 'affiliates'), affiliateRoutes);

export default r;
