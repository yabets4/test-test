import { CartService } from './cart.service.js';
import { ok, badRequest } from '../../../utils/apiResponse.js';

export const CartController = {
    async getCart(req, res) {
        try {
            const companyId = req.auth.companyID;
            const leadId = req.auth.user; // Lead ID from token

            const cart = await CartService.getCart(companyId, leadId);
            return ok(res, cart);
        } catch (err) {
            console.error('Get Cart Error:', err);
            return badRequest(res, 'Failed to fetch cart');
        }
    },

    async addToCart(req, res) {
        try {
            const companyId = req.auth.companyID;
            const leadId = req.auth.user;
            const itemData = req.body;

            if (!itemData.product_id) {
                return badRequest(res, 'Product ID is required');
            }

            const cart = await CartService.addToCart(companyId, leadId, itemData);
            return ok(res, cart);
        } catch (err) {
            console.error('Add To Cart Error:', err);
            return badRequest(res, 'Failed to add item to cart');
        }
    },

    async removeFromCart(req, res) {
        try {
            const companyId = req.auth.companyID;
            const leadId = req.auth.user;
            const { id } = req.params;

            const cart = await CartService.removeFromCart(companyId, leadId, id);
            return ok(res, cart);
        } catch (err) {
            console.error('Remove From Cart Error:', err);
            return badRequest(res, 'Failed to remove item from cart');
        }
    },

    async updateQuantity(req, res) {
        try {
            const companyId = req.auth.companyID;
            const leadId = req.auth.user;
            const { id } = req.params;
            const { quantity } = req.body;

            if (quantity === undefined) {
                return badRequest(res, 'Quantity is required');
            }

            const cart = await CartService.updateQuantity(companyId, leadId, id, quantity);
            return ok(res, cart);
        } catch (err) {
            console.error('Update Quantity Error:', err);
            return badRequest(res, 'Failed to update item quantity');
        }
    }
};
