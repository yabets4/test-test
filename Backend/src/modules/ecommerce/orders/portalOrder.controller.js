import { PortalOrderService } from './portalOrder.service.js';
import { ok, badRequest } from '../../../utils/apiResponse.js';

export const PortalOrderController = {
    async createOrder(req, res) {
        try {
            const companyId = req.auth.companyID;
            const user = {
                id: req.auth.sub, // Lead ID
                customer_id: req.auth.customer_id, // Might be null
                company_id: companyId
            };
            const data = req.body;

            if (!data.items || data.items.length === 0) {
                return badRequest(res, 'Order must have items');
            }

            const order = await PortalOrderService.createOrder(companyId, user, data);
            return ok(res, order);
        } catch (err) {
            console.error('Create Order Error:', err);
            return badRequest(res, err.message || 'Failed to create order');
        }
    },

    async getHistory(req, res) {
        try {
            const companyId = req.auth.companyID;
            // If user is just a lead, they might not have orders yet, or we fetch by lead_id?
            // Usually orders are linked to customer_id.
            // If they are a lead without customer_id, return empty.
            if (!req.auth.customer_id) {
                return ok(res, []);
            }

            const orders = await PortalOrderService.getOrderHistory(companyId, req.auth.customer_id);
            return ok(res, orders);
        } catch (err) {
            console.error('Get Order History Error:', err);
            return badRequest(res, 'Failed to fetch order history');
        }
    }
};
