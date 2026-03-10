import { Router } from "express";
import * as TikTokController from "./tiktok.controller.js";
import permission from "../../../../../middleware/permission.middleware.js";

const r = Router();
const canManageAds = permission(['ads.manage']);
const canViewAds = permission(['ads.view', 'ads.manage']);

r.post("/connect", canManageAds, TikTokController.connect);
r.get("/settings", canManageAds, TikTokController.getSettings);
r.post("/launch", canManageAds, TikTokController.launch);
r.get("/campaigns", canViewAds, TikTokController.listCampaigns);

// Organic Content
r.get("/posts", canViewAds, TikTokController.listPosts);
r.post("/posts/sync", canManageAds, TikTokController.syncPosts);
r.post("/posts/link", canManageAds, TikTokController.linkPost);

export default r;
