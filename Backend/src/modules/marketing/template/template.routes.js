import { Router } from "express";
import {
    getTemplates,
    getTemplate,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    renderTemplate
} from "./template.controller.js";
import permission from "../../../middleware/permission.middleware.js";

const r = Router();

const canRead = permission(['marketing.templates.read', 'marketing.templates.manage']);
const canManage = permission('marketing.templates.manage');

r.get("/", canRead, getTemplates);
r.get("/:id", canRead, getTemplate);
r.post("/", canManage, createTemplate);
r.put("/:id", canManage, updateTemplate);
r.delete("/:id", canManage, deleteTemplate);

r.post("/render", canRead, renderTemplate);

export default r;
