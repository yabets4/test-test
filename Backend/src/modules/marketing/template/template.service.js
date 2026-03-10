import { TemplateModel } from "./template.model.js";

export const TemplateService = {
    async list(companyId) {
        return await TemplateModel.findAll(companyId);
    },

    async get(companyId, templateId) {
        return await TemplateModel.findById(companyId, templateId);
    },

    async create(companyId, data) {
        if (!data.name || !data.channel || !data.content) {
            throw new Error("Template name, channel, and content are required");
        }
        return await TemplateModel.insert(companyId, data);
    },

    async update(companyId, templateId, data) {
        return await TemplateModel.update(companyId, templateId, data);
    },

    async delete(companyId, templateId) {
        return await TemplateModel.remove(companyId, templateId);
    },

    renderTemplate(content, variables) {
        let rendered = content;
        for (const key in variables) {
            const regex = new RegExp(`{{${key}}}`, 'g');
            rendered = rendered.replace(regex, variables[key]);
        }
        return rendered;
    }
};
