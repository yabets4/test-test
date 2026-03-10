import { Router } from "express";
import {
  getLeads,
  getLead,
  createLead,
  updateLead,
  deleteLead,
  getLeadScore,
  recalculateLeadScore,
  recalculateAllScores,
  getLeadScoreHistory,
  getLeadsByCategory,
  getLeadInfo,
} from "./lead.controller.js";
import { createLeadSchema, updateLeadSchema } from "./lead.validation.js";
import validate from "../../../middleware/validate.middleware.js";
import { CheckTierLimit } from "../../../middleware/checkTierLimit.middleware.js";
import permission from "../../../middleware/permission.middleware.js";

const r = Router();

const canRead = permission(['leads.read.all', 'leads.read.own_only']);
const canCreate = permission('leads.create');
const canUpdate = permission(['leads.update.all', 'leads.update.own_only']);
const canDelete = permission(['leads.delete.all', 'leads.delete.own_only']);

r.get("/", canRead, getLeads);
r.get("/info", canRead, getLeadInfo);
r.get("/:id", canRead, getLead);
r.post("/", canCreate, validate(createLeadSchema), CheckTierLimit('leads'), createLead);
r.put("/:id", canUpdate, validate(updateLeadSchema), updateLead);
r.delete("/:id", canDelete, deleteLead);

// Lead Scoring Routes
r.get("/score/category/:category", canRead, getLeadsByCategory);
r.get("/:id/score", canRead, getLeadScore);
r.post("/:id/score/recalculate", canUpdate, recalculateLeadScore);
r.get("/:id/score/history", canRead, getLeadScoreHistory);
r.post("/score/recalculate-all", canUpdate, recalculateAllScores);

export default r;

