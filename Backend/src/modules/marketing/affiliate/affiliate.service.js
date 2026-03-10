import { AffiliateModel } from "./affiliate.model.js";
import crypto from "crypto";

export const AffiliateService = {
    async listAffiliates(companyId) {
        return await AffiliateModel.findAll(companyId);
    },

    async registerAffiliate(companyId, data) {
        // Generate unique referral code if not provided
        if (!data.referral_code) {
            data.referral_code = crypto.randomBytes(4).toString('hex').toUpperCase();
        }

        const affiliate = await AffiliateModel.create(companyId, data);

        // Add initial commission rule if provided
        if (data.initial_rule) {
            await AffiliateModel.createRule(companyId, {
                affiliate_id: affiliate.affiliate_id,
                ...data.initial_rule
            });
        }

        return affiliate;
    },

    async getAffiliateDetails(companyId, id) {
        const affiliate = await AffiliateModel.findById(companyId, id);
        if (!affiliate) throw new Error("Affiliate not found");

        const rules = await AffiliateModel.getRules(companyId, id);
        const stats = await this.getAffiliateStats(companyId, id);
        const ledger = await AffiliateModel.getLedger(companyId, id);

        return { ...affiliate, rules, stats, ledger };
    },

    async updateAffiliate(companyId, id, data) {
        return await AffiliateModel.update(companyId, id, data);
    },

    // --- Elite Commission Engine ---
    async processSaleAttribution(companyId, attributionData) {
        const {
            orderId,
            saleAmount,
            referralCode,
            customerPhone,
            manualAffiliateId,
            items // Array of { product_id, amount }
        } = attributionData;

        let affiliateId = manualAffiliateId;

        // 1. Hybrid Attribution Resolve
        if (!affiliateId && referralCode) {
            const affiliates = await AffiliateModel.findAll(companyId);
            const found = affiliates.find(a => a.referral_code === referralCode);
            if (found) affiliateId = found.affiliate_id;
        }

        if (!affiliateId && customerPhone) {
            const affiliates = await AffiliateModel.findAll(companyId);
            // Search in contact_info JSONB
            const foundByPhone = affiliates.find(a => a.contact_info?.phone === customerPhone);
            if (foundByPhone) affiliateId = foundByPhone.affiliate_id;
        }

        if (!affiliateId) return { success: false, message: "No affiliate attributed" };

        const affiliate = await AffiliateModel.findById(companyId, affiliateId);
        const rules = await AffiliateModel.getRules(companyId, affiliateId);
        const productOverrides = await AffiliateModel.getProductOverrides(companyId);

        // 2. Multi-Layer Calculation
        let totalCommission = 0;
        const auditTrail = [];

        // Simple item-level or total-level calculation
        const itemsToProcess = items || [{ amount: saleAmount }];

        for (const item of itemsToProcess) {
            const override = productOverrides.find(o => o.product_id === item.product_id);
            if (override && !override.is_eligible) {
                auditTrail.push(`Product ${item.product_id} is ineligible for commission.`);
                continue;
            }

            // Layer 1: Direct Commission
            // Logic: Find best matching rule (Product match > Affiliate specific > Tier default)
            let rule = rules.find(r => r.affiliate_id === affiliateId) || rules.find(r => r.tier_id === affiliate.tier);

            if (!rule) continue;

            let itemCommission = 0;
            if (rule.commission_type === 'Percentage') {
                itemCommission = (item.amount * rule.rate) / 100;
            } else {
                itemCommission = rule.rate;
            }

            // Margin Protection Cap
            if (override?.max_commission_rate) {
                const cap = (item.amount * override.max_commission_rate) / 100;
                if (itemCommission > cap) {
                    itemCommission = cap;
                    auditTrail.push(`Capped commission for product ${item.product_id} due to margin protection.`);
                }
            }

            totalCommission += itemCommission;
        }

        // Layer 2: Override Commission (Parent)
        if (affiliate.parent_affiliate_id) {
            const parentRules = await AffiliateModel.getRules(companyId, affiliate.parent_affiliate_id);
            const overrideRule = parentRules.find(r => r.commission_type === 'Override');
            if (overrideRule) {
                const overrideAmount = (saleAmount * overrideRule.rate) / 100;
                await AffiliateModel.addCommission(companyId, {
                    affiliate_id: affiliate.parent_affiliate_id,
                    order_id: orderId,
                    sale_amount: saleAmount,
                    commission_amount: overrideAmount,
                    layer: 'Override',
                    status: 'Locked',
                    notes: `Override from sub-affiliate ${affiliate.name}`
                });
            }
        }

        // 3. Risk Control & Record
        const unlock_at = new Date();
        unlock_at.setDate(unlock_at.getDate() + 30); // Default 30 day lock

        const commissionRecord = await AffiliateModel.addCommission(companyId, {
            affiliate_id: affiliateId,
            order_id: orderId,
            sale_amount: saleAmount,
            commission_amount: totalCommission,
            layer: 'Direct',
            status: 'Locked',
            unlock_at: unlock_at,
            notes: auditTrail.join(' | ')
        });

        return { success: true, commission: commissionRecord };
    },

    async getAffiliateStats(companyId, affiliateId) {
        const commissions = await AffiliateModel.getCommissions(companyId, affiliateId);

        return {
            total_accrued: commissions.reduce((sum, c) => sum + parseFloat(c.commission_amount), 0),
            locked_amount: commissions
                .filter(c => c.status === 'Locked')
                .reduce((sum, c) => sum + parseFloat(c.commission_amount), 0),
            unlocked_balance: commissions
                .filter(c => c.status === 'Unlocked')
                .reduce((sum, c) => sum + parseFloat(c.commission_amount), 0),
            total_sales_generated: commissions.reduce((sum, c) => sum + parseFloat(c.sale_amount), 0)
        };
    },

    async addRule(companyId, data) {
        return await AffiliateModel.createRule(companyId, data);
    },

    async requestPayout(companyId, affiliateId, amount) {
        const affiliate = await AffiliateModel.findById(companyId, affiliateId);
        if (!affiliate) throw new Error("Affiliate not found");

        if (parseFloat(affiliate.commission_balance) < amount) {
            throw new Error("Insufficient commission balance for payout");
        }

        // Create a pending payout record
        const payout = await AffiliateModel.createPayout(companyId, {
            affiliate_id: affiliateId,
            amount: amount,
            status: 'Pending'
        });

        // Note: Ledger entry is usually created when status moves to 'Completed'
        // to avoid balance issues if the payout fails.

        return payout;
    },

    async listPayouts(companyId, affiliateId = null) {
        return await AffiliateModel.getPayouts(companyId, affiliateId);
    },

    async getGlobalStats(companyId) {
        return await AffiliateModel.getGlobalStats(companyId);
    },

    async unlockEligibleCommissions(companyId) {
        const commissions = await AffiliateModel.getCommissions(companyId);
        const now = new Date();

        for (const commission of commissions) {
            if (commission.status === 'Locked' && new Date(commission.unlock_at) <= now) {
                // Unlock and move to Ledger
                await AffiliateModel.updateCommissionStatus(companyId, commission.commission_id, 'Unlocked');

                await AffiliateModel.addLedgerEntry(companyId, {
                    affiliate_id: commission.affiliate_id,
                    type: 'Credit',
                    amount: commission.commission_amount,
                    reference_id: commission.commission_id,
                    description: `Commission unlocked for Order #${commission.order_id}`
                });
            }
        }
    },

    // Tier Management
    async createTier(companyID, data) {
        return await AffiliateModel.createTier(companyID, data);
    },

    async updateTier(companyID, tierID, data) {
        return await AffiliateModel.updateTier(companyID, tierID, data);
    },

    async getTiers(companyID) {
        return await AffiliateModel.getTiers(companyID);
    },

    async deleteTier(companyID, tierID) {
        return await AffiliateModel.deleteTier(companyID, tierID);
    }
};
