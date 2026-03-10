import { LeadsService } from "./lead.service.js";
import { ok, badRequest, notFound } from "../../../utils/apiResponse.js";
import * as LeadScoring from "./lead.scoring.js";

// GET lead info (metadata for form)
export async function getLeadInfo(req, res) {
  try {
    const { companyID } = req.auth;
    const info = await LeadsService.getInfo(companyID);
    console.log("[Controller] Lead info:", info);
    return ok(res, info);
  } catch (err) {
    return badRequest(res, err.message);
  }
}

// GET all leads
export async function getLeads(req, res) {
  try {
    const { companyID } = req.auth;
    const leads = await LeadsService.list(companyID);
    return ok(res, leads);
  } catch (err) {
    return badRequest(res, err.message);
  }
}

// GET single lead by lead_id (LEAD-XX)
export async function getLead(req, res) {
  try {
    const { companyID } = req.auth;
    const { id: leadId } = req.params;
    const lead = await LeadsService.get(companyID, leadId);
    if (!lead) return notFound(res, "Lead not found");
    return ok(res, lead);
  } catch (err) {
    return badRequest(res, err.message);
  }
}

// CREATE new lead
export async function createLead(req, res) {
  try {
    const { companyID } = req.auth;
    const leadData = { ...req.body };

    const newLead = await LeadsService.create(companyID, leadData);
    return ok(res, newLead);
  } catch (err) {
    return badRequest(res, err.message);
  }
}

// UPDATE lead by lead_id
export async function updateLead(req, res) {
  try {
    const { companyID } = req.auth;
    const { id: leadId } = req.params;
    const leadData = { ...req.body };

    const updated = await LeadsService.update(
      companyID,
      leadId,
      leadData
    );

    if (!updated) return notFound(res, "Lead not found");
    return ok(res, updated);
  } catch (err) {
    return badRequest(res, err.message);
  }
}

// DELETE lead by lead_id
export async function deleteLead(req, res) {
  try {
    const { companyID } = req.auth;
    const { id: leadId } = req.params;
    const deleted = await LeadsService.delete(companyID, leadId);
    if (!deleted) return notFound(res, "Lead not found");
    return ok(res, { message: "Lead deleted" });
  } catch (err) {
    return badRequest(res, err.message);
  }
}

// LEAD SCORING ENDPOINTS

// GET lead score breakdown
export async function getLeadScore(req, res) {
  try {
    const { companyID } = req.auth;
    const { id: leadId } = req.params;
    const scoreData = await LeadScoring.getScoreBreakdown(companyID, leadId);
    return ok(res, scoreData);
  } catch (err) {
    console.error("Get lead score error:", err.message);
    return badRequest(res, err.message);
  }
}

// POST recalculate single lead score
export async function recalculateLeadScore(req, res) {
  try {
    const { companyID } = req.auth;
    const { id: leadId } = req.params;
    const scoreData = await LeadScoring.calculateLeadScore(companyID, leadId);
    return ok(res, scoreData);
  } catch (err) {
    console.error("Recalculate lead score error:", err.message);
    return badRequest(res, err.message);
  }
}

// POST recalculate all lead scores
export async function recalculateAllScores(req, res) {
  try {
    const { companyID } = req.auth;
    const result = await LeadScoring.recalculateAllScores(companyID);
    return ok(res, result);
  } catch (err) {
    console.error("Recalculate all scores error:", err.message);
    return badRequest(res, err.message);
  }
}

// GET lead score history
export async function getLeadScoreHistory(req, res) {
  try {
    const { companyID } = req.auth;
    const { id: leadId } = req.params;
    const limit = parseInt(req.query.limit) || 10;
    const history = await LeadScoring.getScoreHistory(companyID, leadId, limit);
    return ok(res, history);
  } catch (err) {
    console.error("Get score history error:", err.message);
    return badRequest(res, err.message);
  }
}

// GET leads by category (Hot/Warm/Cold)
export async function getLeadsByCategory(req, res) {
  try {
    const { companyID } = req.auth;
    const { category } = req.params; // 'Hot', 'Warm', or 'Cold'

    if (!['Hot', 'Warm', 'Cold'].includes(category)) {
      return badRequest(res, "Category must be 'Hot', 'Warm', or 'Cold'");
    }

    const leads = await LeadScoring.getLeadsByCategory(companyID, category);
    return ok(res, leads);
  } catch (err) {
    console.error("Get leads by category error:", err.message);
    return badRequest(res, err.message);
  }
}
