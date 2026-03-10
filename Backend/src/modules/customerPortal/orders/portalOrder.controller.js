import { PortalOrderService } from './portalOrder.service.js';
import { ok, badRequest } from '../../../utils/apiResponse.js';

export const PortalOrderController = {
    async createOrder(req, res) {
        try {
            const companyId = req.auth.companyID;
            const customerId = req.auth.user; // Assuming JWT subject is customer_id
            const data = req.body;

            if (!data.items || data.items.length === 0) {
                return badRequest(res, 'Order must have items');
            }

            const order = await PortalOrderService.createOrder(companyId, customerId, data);
            return ok(res, order);
        } catch (err) {
            console.error('Create Order Error:', err);
            return badRequest(res, err.message || 'Failed to create order');
        }
    },

    async getHistory(req, res) {
        try {
            const companyId = req.auth.companyID;
            const customerId = req.auth.user;

            const orders = await PortalOrderService.getOrderHistory(companyId, customerId);
            return ok(res, orders);
        } catch (err) {
            console.error('Get Order History Error:', err);
            return badRequest(res, 'Failed to fetch order history');
        }
    }
};
