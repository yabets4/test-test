import { TemplateService } from "./template.service.js";
import { ok, badRequest, notFound } from "../../../utils/apiResponse.js";

export async function getTemplates(req, res) {
    try {
        const { companyID } = req.auth;
        const templates = await TemplateService.list(companyID);
        return ok(res, templates);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function getTemplate(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const template = await TemplateService.get(companyID, id);
        if (!template) return notFound(res, "Template not found");
        return ok(res, template);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function createTemplate(req, res) {
    try {
        const { companyID } = req.auth;
        const template = await TemplateService.create(companyID, req.body);
        return ok(res, template);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function updateTemplate(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const updated = await TemplateService.update(companyID, id, req.body);
        if (!updated) return notFound(res, "Template not found");
        return ok(res, updated);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function deleteTemplate(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const deleted = await TemplateService.delete(companyID, id);
        if (!deleted) return notFound(res, "Template not found");
        return ok(res, { message: "Template deleted" });
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function renderTemplate(req, res) {
    try {
        const { content, variables } = req.body;
        const rendered = TemplateService.renderTemplate(content, variables);
        return ok(res, { rendered });
    } catch (err) {
        return badRequest(res, err.message);
    }
}
