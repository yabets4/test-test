import pool from '../../../loaders/db.loader.js';
import OrderService from '../../crm/order/order.service.js';

export const PortalOrderService = {
    async createOrder(companyId, customerId, data) {
        // 1. Prepare Order Payload for OrderService
        // OrderService expects: { customer_id, items: [{product_id, quantity...}], ... }

        // Fetch product details to ensure valid prices and names (avoid trust client price)
        const items = [];
        let totalAmount = 0;

        for (const item of data.items) {
            const productRes = await pool.query(
                `SELECT price, product_name, sku FROM products WHERE company_id = $1 AND product_id = $2`,
                [companyId, item.product_id]
            );
            const product = productRes.rows[0];
            if (!product) throw new Error(`Product ${item.product_id} not found`);

            const quantity = item.quantity || 1;
            const unitPrice = parseFloat(product.price);

            items.push({
                product_id: item.product_id,
                name: product.product_name,
                sku: product.sku,
                quantity: quantity,
                unit_price: unitPrice,
                description: item.description // Optional
            });

            totalAmount += (unitPrice * quantity);
        }

        const orderData = {
            customer_id: customerId,
            lead_id: customerId, // OrderService often uses lead_id as the primary link, mapping customer_id to it if needed depending on schema
            // Schema has both lead_id and customer_id columns.
            // CRM usually links Orders to Leads. But here we have a Customer.
            // Check OrderService.create: it uses `data.customer_id || (data.lead_id...`
            // Let's pass both.
            status: 'Pending', // E-Commerce orders start as Pending (or Confirmed if payment skipped/mocked)
            order_date: new Date(),
            total_amount: totalAmount,
            notes: data.notes || 'Order via Customer Portal',
            orderItems: items
        };

        const orderService = new OrderService();
        const newOrder = await orderService.createOrder(companyId, orderData);

        return newOrder;
    },

    async getOrderHistory(companyId, customerId) {
        // Re-using OrderService.findAll is efficient but might expose too much info or return all orders.
        // OrderService.findAll returns *all* orders for company. We need to filter by customer_id.
        // OrderModel has `findById` but not `findAllByCustomer`.
        // Let's implement specific query here.

        // Fetch orders
        const query = `
            SELECT order_id, status, order_date, delivery_date, total_amount, notes
            FROM orders
            WHERE company_id = $1 AND customer_id = $2
            ORDER BY created_at DESC
        `;
        const { rows: orders } = await pool.query(query, [companyId, customerId]);

        // Attach items (lightweight)
        for (const order of orders) {
            const itemsRes = await pool.query(
                `SELECT product_name, quantity, unit_price FROM order_items WHERE company_id = $1 AND order_id = $2`,
                [companyId, order.order_id]
            );
            order.items = itemsRes.rows;
        }

        return orders;
    }
};
