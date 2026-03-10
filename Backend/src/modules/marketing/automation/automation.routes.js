import { Router } from "express";
import {
    getRules,
    getRule,
    createRule,
    updateRule,
    deleteRule
} from "./automation.controller.js";
import permission from "../../../middleware/permission.middleware.js";

const r = Router();

const canRead = permission(['marketing.automation.read', 'marketing.automation.manage']);
const canManage = permission('marketing.automation.manage');

r.get("/", canRead, getRules);
r.get("/:id", canRead, getRule);
r.post("/", canManage, createRule);
r.put("/:id", canManage, updateRule);
r.delete("/:id", canManage, deleteRule);

export default r;
