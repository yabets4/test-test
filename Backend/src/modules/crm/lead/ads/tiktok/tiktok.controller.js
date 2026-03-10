import * as TikTokService from "./tiktok.service.js";
import { ok, badRequest } from "../../../../../utils/apiResponse.js";

export async function connect(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await TikTokService.connect(companyID, req.body);
        return ok(res, result);
    } catch (e) {
        console.error("TikTok Connect Error:", e);
        return badRequest(res, e.message);
    }
}

export async function getSettings(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await TikTokService.getIntegration(companyID);
        return ok(res, result);
    } catch (e) {
        console.error("TikTok Get Settings Error:", e);
        return badRequest(res, e.message);
    }
}

export async function launch(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await TikTokService.launchCampaign(companyID, req.body);
        return ok(res, result);
    } catch (e) {
        console.error("TikTok Launch Error:", e);
        return badRequest(res, e.message);
    }
}

export async function listCampaigns(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await TikTokService.getCampaigns(companyID);
        return ok(res, result);
    } catch (e) {
        console.error("TikTok List Campaigns Error:", e);
        return badRequest(res, e.message);
    }
}

export async function listPosts(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await TikTokService.listOrganicPosts(companyID);
        return ok(res, result);
    } catch (e) {
        console.error("TikTok List Posts Error:", e);
        return badRequest(res, e.message);
    }
}

export async function syncPosts(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await TikTokService.syncOrganicPosts(companyID);
        return ok(res, result);
    } catch (e) {
        console.error("TikTok Sync Posts Error:", e);
        return badRequest(res, e.message);
    }
}

export async function linkPost(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await TikTokService.linkPost(companyID, req.body);
        return ok(res, result);
    } catch (e) {
        console.error("TikTok Link Post Error:", e);
        return badRequest(res, e.message);
    }
}

