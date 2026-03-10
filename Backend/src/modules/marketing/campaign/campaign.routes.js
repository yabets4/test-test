import { Router } from "express";
import {
    getCampaigns,
    getCampaign,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    broadcastCampaign,
    getIntegrationData
} from "./campaign.controller.js";
import permission from "../../../middleware/permission.middleware.js";
// import { validateCampaign } from "./campaign.validation.js";

const r = Router();

const canRead = permission(['marketing.campaigns.read', 'marketing.campaigns.manage']);
const canManage = permission('marketing.campaigns.manage');

r.get("/", canRead, getCampaigns);
r.get("/:id", canRead, getCampaign);
r.post("/", canManage, createCampaign);
r.put("/:id", canManage, updateCampaign);
r.delete("/:id", canManage, deleteCampaign);
r.get("/integration/data", canRead, getIntegrationData);
r.post("/:id/broadcast", canManage, broadcastCampaign);

export default r;
