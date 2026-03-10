import * as MarketingService from "./marketing.service.js";
import { ok, badRequest } from "../../../utils/apiResponse.js";

export async function connect(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MarketingService.connectAccount(companyID, req.body);
        return ok(res, result);
    } catch (e) {
        console.error("Marketing Connect Error:", e);
        return badRequest(res, e.message);
    }
}

export async function getConnections(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MarketingService.getConnections(companyID);
        return ok(res, result);
    } catch (e) {
        console.error("Marketing Get Connections Error:", e);
        return badRequest(res, e.message);
    }
}

export async function disconnect(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MarketingService.disconnectAccount(companyID, req.params.id);
        return ok(res, result);
    } catch (e) {
        console.error("Marketing Disconnect Error:", e);
        return badRequest(res, e.message);
    }
}

export async function syncPosts(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MarketingService.syncAllPosts(companyID);
        return ok(res, result);
    } catch (e) {
        console.error("Marketing Sync Posts Error:", e);
        return badRequest(res, e.message);
    }
}

export async function listPosts(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MarketingService.listPosts(companyID, req.query);
        return ok(res, result);
    } catch (e) {
        console.error("Marketing List Posts Error:", e);
        return badRequest(res, e.message);
    }
}

export async function publishPost(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MarketingService.publishPost(companyID, req.body);
        return ok(res, result);
    } catch (e) {
        console.error("Marketing Publish Post Error:", e);
        return badRequest(res, e.message);
    }
}

export async function linkPost(req, res) {
    try {
        const { companyID } = req.auth;
        const result = await MarketingService.linkPost(companyID, req.body);
        return ok(res, result);
    } catch (e) {
        console.error("Marketing Link Post Error:", e);
        return badRequest(res, e.message);
    }
}
