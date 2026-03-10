import { Router } from "express";
import * as MetaController from "./meta.controller.js";
import permission from "../../../../../middleware/permission.middleware.js";

const r = Router();
const canManageAds = permission(['ads.manage']);
const canViewAds = permission(['ads.view', 'ads.manage']);

r.post("/connect", canManageAds, MetaController.connect);
r.get("/settings", canManageAds, MetaController.getSettings);
r.post("/launch", canManageAds, MetaController.launch);
r.get("/campaigns", canViewAds, MetaController.listCampaigns);
r.post("/sync", canManageAds, MetaController.sync);

// Organic Content
r.get("/posts", canViewAds, MetaController.listPosts);
r.post("/posts/sync", canManageAds, MetaController.syncPosts);
r.post("/posts/publish", canManageAds, MetaController.publishPost);
r.post("/posts/link", canManageAds, MetaController.linkPost);

export default r;
