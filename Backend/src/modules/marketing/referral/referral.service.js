import { ReferralModel, LoyaltyModel } from "./referral.model.js";

export const ReferralService = {
    async list(companyId) {
        return await ReferralModel.findAll(companyId);
    },

    async create(companyId, data) {
        if (!data.referrer_id || !data.referral_code) {
            throw new Error("Referrer ID and Referral Code are required");
        }
        return await ReferralModel.insert(companyId, data);
    },

    async convertReferral(companyId, referralId, referredCustomerId) {
        const referral = await ReferralModel.findById(companyId, referralId);
        if (!referral) throw new Error("Referral not found");

        // Update referral status
        const updated = await ReferralModel.updateStatus(companyId, referralId, 'Approved', referredCustomerId);

        // Reward the referrer if it's points
        if (referral.reward_type === 'Points') {
            await LoyaltyModel.updateBalance(
                companyId,
                referral.referrer_id,
                referral.reward_value,
                'Earned',
                'Referral',
                referralId
            );
        }

        // Trigger Automation
        try {
            const { AutomationService } = await import('../automation/automation.service.js');
            await AutomationService.processEvent(companyId, 'ReferralCompleted', {
                ...referral,
                referred_customer_id: referredCustomerId
            });
        } catch (err) {
            console.error('[Service] Automation trigger failed for referral:', err);
        }

        return updated;
    },

    async getLoyaltyBalance(companyId, customerId) {
        return await LoyaltyModel.getBalance(companyId, customerId);
    },

    async getLoyaltyTransactions(companyId, customerId) {
        return await LoyaltyModel.getTransactions(companyId, customerId);
    },

    async getSummary(companyId) {
        return await LoyaltyModel.getSummary(companyId);
    },

    async getTiers(companyId) {
        return await LoyaltyModel.getTiers(companyId);
    },

    async updateTier(companyId, data) {
        return await LoyaltyModel.upsertTier(companyId, data);
    },

    async listAllTransactions(companyId) {
        return await LoyaltyModel.getAllTransactions(companyId);
    },

    async issuePoints(companyId, data) {
        return await LoyaltyModel.updateBalance(
            companyId,
            data.customer_id,
            data.points,
            data.type || 'Earned',
            data.reference_type || 'Manual',
            data.reference_id
        );
    }
};
