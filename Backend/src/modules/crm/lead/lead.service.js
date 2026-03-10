// services/leads.service.js
import { LeadsModel } from "./lead.model.js";
import { ensureEmailNotRegistered } from "../emailChecker.js";
import { calculateLeadScore } from "./lead.scoring.js";

export const LeadsService = {
  // List all leads
  async list(companyId) {
    if (!companyId) throw new Error("companyId is required");
    console.log("[Service] Listing leads for company:", companyId);
    return LeadsModel.findAll(companyId);
  },

  async getInfo(companyId) {
    if (!companyId) throw new Error("companyId is required");
    return LeadsModel.getInfo(companyId);
  },

  // Get a single lead
  async get(companyId, leadId) {
    if (!companyId || !leadId) throw new Error("companyId and leadId are required");
    console.log("[Service] Fetching lead:", leadId, "for company:", companyId);
    return LeadsModel.findById(companyId, leadId);
  },

  // Create a lead
  async create(companyId, data) {
    if (!companyId) throw new Error("companyId is required");
    console.log("[Service] Creating lead for company:", companyId);
    console.log("[Service] Input data:", data);

    try {
      const newLead = await LeadsModel.insert(companyId, data);

      if (!newLead) {
        throw new Error(`A lead with phone number ${data.primary_phone} already exists.`);
      }

      console.log("[Service] Lead created successfully:", newLead.lead_id);

      // Trigger Automation
      try {
        const { AutomationService } = await import('../../marketing/automation/automation.service.js');
        await AutomationService.processEvent(companyId, 'LeadCreated', newLead);
      } catch (err) {
        console.error('[Service] Automation trigger failed for lead:', err);
      }

      // Calculate initial lead score
      try {
        await calculateLeadScore(companyId, newLead.lead_id);
      } catch (scoreErr) {
        console.log("[Service] Error calculating initial lead score:", scoreErr);
        // Don't fail the create if scoring fails
      }

      return newLead;
    } catch (err) {
      console.log("[Service] Error creating lead:", err);
      throw err;
    }
  },

  // Update a lead
  async update(companyId, leadId, data) {
    if (!companyId || !leadId) throw new Error("companyId and leadId are required");
    if (!data || Object.keys(data).length === 0) {
      throw new Error("No data provided to update lead");
    }

    console.log("[Service] Updating lead:", leadId, "for company:", companyId);

    try {
      const updatedLead = await LeadsModel.update(
        companyId,
        leadId,
        data
      );
      console.log("[Service] Lead updated successfully:", leadId);

      // Recalculate lead score
      try {
        await calculateLeadScore(companyId, leadId);
      } catch (scoreErr) {
        console.log("[Service] Error recalculating lead score:", scoreErr);
        // Don't fail the update if scoring fails
      }

      return updatedLead;
    } catch (err) {
      console.error("[Service] Error updating lead:", err);
      throw err;
    }
  },

  // Delete lead (attachments cascade automatically)
  async delete(companyId, leadId) {
    if (!companyId || !leadId) throw new Error("companyId and leadId are required");
    console.log("[Service] Deleting lead:", leadId, "for company:", companyId);

    try {
      const deleted = await LeadsModel.remove(companyId, leadId);
      console.log("[Service] Lead deleted successfully:", leadId);
      return deleted;
    } catch (err) {
      console.error("[Service] Error deleting lead:", err);
      throw err;
    }
  },
};
