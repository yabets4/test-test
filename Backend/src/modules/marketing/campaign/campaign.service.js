import { CampaignModel } from "./campaign.model.js";
import { TransactionManager } from "../../finance/transaction.manager.js";
import { NotificationService } from "../../notifications/notification.service.js";
import { SegmentModel } from "../segment/segment.model.js";

export const CampaignService = {
    async list(companyId) {
        return await CampaignModel.findAll(companyId);
    },

    async get(companyId, campaignId) {
        return await CampaignModel.getAggregatedCampaign(companyId, campaignId);
    },

    async create(companyId, data) {
        if (!data.name || !data.type) {
            throw new Error("Campaign name and type are required");
        }

        // If activating immediately, check budget
        if (data.status === 'Active' && data.budget > 0 && data.allocated_account_id) {
            await TransactionManager.handleEvent(companyId, 'MARKETING_CAMPAIGN_ACTIVATE', {
                amount: data.budget,
                account_id: data.allocated_account_id,
                date: new Date(),
                description: `Budget validation for campaign: ${data.name}`
            }, 'SYSTEM');
        }

        const campaign = await CampaignModel.insert(companyId, data);

        // Notify responsible staff
        if (campaign.responsible_staff_id) {
            await NotificationService.send(companyId, {
                title: 'New Campaign Assigned',
                message: `You have been assigned as the responsible staff for the campaign: ${campaign.name}`,
                user_id: campaign.responsible_staff_id,
                type: 'CampaignTask',
                reference_id: campaign.campaign_id
            }, ['Internal']); // Just internal for staff assignment usually
        }

        return campaign;
    },

    async update(companyId, campaignId, data) {
        const oldCampaign = await CampaignModel.findById(companyId, campaignId);
        if (!oldCampaign) throw new Error("Campaign not found");

        // Check for status change to Active
        if (data.status === 'Active' && oldCampaign.status !== 'Active' && (data.budget || oldCampaign.budget) > 0) {
            const budget = data.budget || oldCampaign.budget;
            const accountId = data.allocated_account_id || oldCampaign.allocated_account_id;

            if (accountId) {
                await TransactionManager.handleEvent(companyId, 'MARKETING_CAMPAIGN_ACTIVATE', {
                    amount: budget,
                    account_id: accountId,
                    date: new Date(),
                    description: `Budget validation for campaign: ${data.name || oldCampaign.name}`
                }, 'SYSTEM');
            }
        }

        const updated = await CampaignModel.update(companyId, campaignId, data);

        // Notify staff if responsibility changed or status reached important milestone
        if (data.status && data.status !== oldCampaign.status && updated.responsible_staff_id) {
            await NotificationService.send(companyId, {
                title: 'Campaign Status Updated',
                message: `The campaign "${updated.name}" is now ${updated.status}.`,
                user_id: updated.responsible_staff_id,
                type: 'CampaignUpdate',
                reference_id: campaignId
            }, ['Internal']);
        }

        return updated;
    },

    async executeBroadcast(companyId, campaignId) {
        const campaign = await CampaignModel.getAggregatedCampaign(companyId, campaignId);
        if (!campaign) throw new Error("Campaign not found");
        if (!campaign.segment_id) throw new Error("No segment targeted for this campaign");

        const members = await SegmentModel.getMembers(companyId, campaign.segment_id);
        if (members.length === 0) throw new Error("Target segment is empty");

        const channels = Array.isArray(campaign.channels) ? campaign.channels : JSON.parse(campaign.channels || '[]');

        let successCount = 0;
        for (const member of members) {
            // Send unified message to all platforms at once for each member
            // In a real scenario, member object would contain phone, telegram_id, etc.
            await NotificationService.send(companyId, {
                user_id: member.customer_id || member.lead_id,
                title: `Campaign: ${campaign.name}`,
                message: `Special Offer: Check out our ${campaign.name}!`,
                type: 'CampaignBroadcast',
                reference_id: campaignId,
                metadata: {
                    phone: member.phone,
                    chat_id: member.telegram_id
                }
            }, channels);
            successCount++;
        }

        return { success: true, recipients: members.length, channels_used: channels };
    },

    async delete(companyId, campaignId) {
        return await CampaignModel.remove(companyId, campaignId);
    },

    async getIntegrationData(companyId) {
        return await CampaignModel.getIntegrationData(companyId);
    },

    async recordConversion(companyId, campaignId, amount) {
        if (!campaignId) return;
        return await CampaignModel.incrementRevenue(companyId, campaignId, amount);
    }
};
