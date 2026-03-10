import { CheckoutService } from './checkout.service.js';
import { ok, badRequest } from '../../../utils/apiResponse.js';

export const CheckoutController = {
    async createQuote(req, res) {
        try {
            const companyId = req.auth.companyID;
            const leadId = req.auth.user;
            const { opportunity_id } = req.body;

            if (!opportunity_id) return badRequest(res, 'Opportunity ID is required');

            const quoteId = await CheckoutService.createQuote(companyId, leadId, opportunity_id);
            return ok(res, { quote_id: quoteId });
        } catch (err) {
            console.error('Create Quote Error:', err);
            return badRequest(res, err.message || 'Failed to generate quote');
        }
    },

    async placeOrder(req, res) {
        try {
            const companyId = req.auth.companyID;
            const { quote_id } = req.body;

            if (!quote_id) return badRequest(res, 'Quote ID is required');

            const order = await CheckoutService.placeOrder(companyId, quote_id);
            return ok(res, order);
        } catch (err) {
            console.error('Place Order Error:', err);
            return badRequest(res, err.message || 'Failed to place order');
        }
    }
};
