import pool from '../../../loaders/db.loader.js';
import { v4 as uuidv4 } from 'uuid';

export const PricingModel = {

    // --- LEGACY METHODS REMOVED PER AI UPGRADE ---
    // Margin rules are now handled autonomously by the Strategic Revenue Engine.
    // Methods createMarginRule, findMarginRules, etc. are deprecated.

    /** Quote Margin Audits (LEGACY: Disabled per AI upgrade) */
    async createMarginAudit(companyId, data) {
        // Logging locally instead of DB persistence for now to avoid 'relation does not exist' errors
        console.log(`[Margin Audit] Quote: ${data.quote_id} | Status: ${data.status} | Margin: ${data.margin_percent}%`);
        return { success: true };
    },

    async findMarginAuditsByQuote(companyId, quoteId) {
        // LEGACY: Removed per user request
        return [];
    }
};
