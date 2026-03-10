import { Router } from "express";
import { AffiliateController } from "./affiliate.controller.js";

const r = Router();

// Tier Management
r.get("/tiers", AffiliateController.listTiers);
r.post("/tiers", AffiliateController.createTier);
r.put("/tiers/:id", AffiliateController.updateTier);
r.delete("/tiers/:id", AffiliateController.deleteTier);

// Affiliate Management
r.get("/", AffiliateController.list);
r.get("/global-stats", AffiliateController.getGlobalStats);
r.post("/", AffiliateController.create);

// Parameterized Affiliate Routes (Should be at the bottom)
r.get("/:id", AffiliateController.get);
r.patch("/:id", AffiliateController.update);
r.get("/:id/stats", AffiliateController.getCommissions);
r.get("/:id/payouts", AffiliateController.listPayouts);
r.post("/:id/payouts", AffiliateController.requestPayout);

// Commission Rules
r.post("/rules", AffiliateController.addRule);

export default r;
