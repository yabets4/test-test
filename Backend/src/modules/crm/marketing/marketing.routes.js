import { Router } from "express";
import * as MarketingController from "./marketing.controller.js";
import permission from "../../../middleware/permission.middleware.js";

const r = Router();
const canManage = permission(['ads.manage']); // Reusing ads permission or create 'marketing.manage'
const canView = permission(['ads.view', 'ads.manage']);

// Social Accounts
r.post("/accounts/connect", canManage, MarketingController.connect);
r.get("/accounts", canView, MarketingController.getConnections);
r.delete("/accounts/:id", canManage, MarketingController.disconnect);

// Content
r.get("/posts", canView, MarketingController.listPosts);
r.post("/posts/sync", canManage, MarketingController.syncPosts);
r.post("/posts/publish", canManage, MarketingController.publishPost);
r.post("/posts/link", canManage, MarketingController.linkPost);

export default r;
