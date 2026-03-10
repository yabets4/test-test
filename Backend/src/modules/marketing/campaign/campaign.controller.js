import { CampaignService } from "./campaign.service.js";
import { ok, badRequest, notFound } from "../../../utils/apiResponse.js";

export async function getCampaigns(req, res) {
    try {
        const { companyID } = req.auth;
        const campaigns = await CampaignService.list(companyID);
        return ok(res, campaigns);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function getCampaign(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const campaign = await CampaignService.get(companyID, id);
        if (!campaign) return notFound(res, "Campaign not found");
        return ok(res, campaign);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function createCampaign(req, res) {
    try {
        const { companyID } = req.auth;
        const campaign = await CampaignService.create(companyID, req.body);
        return ok(res, campaign);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function updateCampaign(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const updated = await CampaignService.update(companyID, id, req.body);
        if (!updated) return notFound(res, "Campaign not found");
        return ok(res, updated);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function deleteCampaign(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const deleted = await CampaignService.delete(companyID, id);
        if (!deleted) return notFound(res, "Campaign not found");
        return ok(res, { message: "Campaign deleted" });
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function broadcastCampaign(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const result = await CampaignService.executeBroadcast(companyID, id);
        return ok(res, result);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function getIntegrationData(req, res) {
    try {
        const { companyID } = req.auth;
        const data = await CampaignService.getIntegrationData(companyID);
        return ok(res, data);
    } catch (err) {
        return badRequest(res, err.message);
    }
}
