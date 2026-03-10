import * as MetaService from "./meta.service.js";
import { ok, badRequest } from "../../../../../utils/apiResponse.js";

export async function connect(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MetaService.connect(companyID, req.body);
        return ok(res, result);
    } catch (e) {
        console.error("Meta Connect Error:", e);
        return badRequest(res, e.message);
    }
}

export async function getSettings(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MetaService.getIntegration(companyID);
        return ok(res, result);
    } catch (e) {
        console.error("Meta Get Settings Error:", e);
        return badRequest(res, e.message);
    }
}

export async function launch(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MetaService.launchCampaign(companyID, req.body);
        return ok(res, result);
    } catch (e) {
        console.error("Meta Launch Error:", e);
        return badRequest(res, e.message);
    }
}

export async function listCampaigns(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MetaService.getCampaigns(companyID);
        return ok(res, result);
    } catch (e) {
        console.error("Meta List Campaigns Error:", e);
        return badRequest(res, e.message);
    }
}

export async function sync(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MetaService.syncMetrics(companyID);
        return ok(res, result);
    } catch (e) {
        console.error("Meta Sync Error:", e);
        return badRequest(res, e.message);
    }
}

export async function listPosts(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MetaService.listOrganicPosts(companyID);
        return ok(res, result);
    } catch (e) {
        console.error("Meta List Posts Error:", e);
        return badRequest(res, e.message);
    }
}

export async function syncPosts(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MetaService.syncOrganicPosts(companyID);
        return ok(res, result);
    } catch (e) {
        console.error("Meta Sync Posts Error:", e);
        return badRequest(res, e.message);
    }
}

export async function publishPost(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MetaService.publishOrganicPost(companyID, req.body);
        return ok(res, result);
    } catch (e) {
        console.error("Meta Publish Post Error:", e);
        return badRequest(res, e.message);
    }
}

export async function linkPost(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MetaService.linkPost(companyID, req.body);
        return ok(res, result);
    } catch (e) {
        console.error("Meta Link Post Error:", e);
        return badRequest(res, e.message);
    }
}

