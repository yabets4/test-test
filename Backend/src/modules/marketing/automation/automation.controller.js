import { AutomationService } from "./automation.service.js";
import { ok, badRequest, notFound } from "../../../utils/apiResponse.js";

export async function getRules(req, res) {
    try {
        const { companyID } = req.auth;
        const rules = await AutomationService.list(companyID);
        return ok(res, rules);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function getRule(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const rule = await AutomationService.get(companyID, id);
        if (!rule) return notFound(res, "Rule not found");
        return ok(res, rule);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function createRule(req, res) {
    try {
        const { companyID } = req.auth;
        const rule = await AutomationService.create(companyID, req.body);
        return ok(res, rule);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function updateRule(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const updated = await AutomationService.update(companyID, id, req.body);
        if (!updated) return notFound(res, "Rule not found");
        return ok(res, updated);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function deleteRule(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const deleted = await AutomationService.delete(companyID, id);
        if (!deleted) return notFound(res, "Rule not found");
        return ok(res, { message: "Rule deleted" });
    } catch (err) {
        return badRequest(res, err.message);
    }
}
