import pool from '../../../loaders/db.loader.js';
import OrderService from '../../crm/order/order.service.js';

export const PortalOrderService = {
    async createOrder(companyId, user, data) {
        // user = { id (lead_id), customer_id, ... }
        let customerId = user.customer_id;

        const client = await pool.connect();

        try {
            // 1. If Lead doesn't have a Customer ID, PROMOTE them.
            if (!customerId) {
                await client.query('BEGIN');

                // A. Generate Customer ID
                const nextCusRes = await client.query(
                    `UPDATE companies
                     SET next_customer_number = COALESCE(next_customer_number, 0) + 1
                     WHERE company_id = $1
                     RETURNING next_customer_number`,
                    [companyId]
                );
                const nextNum = nextCusRes.rows[0].next_customer_number;
                customerId = `CUS-${String(nextNum).padStart(2, "0")}`;

                // B. Create Customer Record (No password here, password is in Leads)
                await client.query(
                    `INSERT INTO customers (company_id, customer_id, status)
                     VALUES ($1, $2, 'Active')`,
                    [companyId, customerId]
                );

                // C. Create Customer Profile (Copy from Leads Profile)
                // Fetch lead profile first
                const leadProfileRes = await client.query(
                    `SELECT name, email, primary_phone as phone, address 
                     FROM leads_profile WHERE company_id = $1 AND lead_id = $2`,
                    [companyId, user.id]
                );
                const lp = leadProfileRes.rows[0];
                if (lp) {
                    await client.query(
                        `INSERT INTO customer_profiles (
                            company_id, customer_id, name, email, phone, billing_address, customer_type, created_at
                        ) VALUES ($1, $2, $3, $4, $5, $6, 'Individual', NOW())`,
                        [companyId, customerId, lp.name, lp.email, lp.phone, lp.address || '']
                    );
                }

                // D. Update Lead with new Customer ID
                await client.query(
                    `UPDATE leads SET customer_id = $1 WHERE company_id = $2 AND lead_id = $3`,
                    [customerId, companyId, user.id]
                );

                await client.query('COMMIT');
            }

            // 2. Prepare Order Items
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
                    description: item.description
                });

                totalAmount += (unitPrice * quantity);
            }

            // 3. Create Order
            const orderData = {
                customer_id: customerId,
                lead_id: user.id,
                status: 'Pending',
                order_date: new Date(),
                total_amount: totalAmount,
                notes: data.notes || 'Order via E-Commerce',
                orderItems: items
            };

            const orderService = new OrderService();
            const newOrder = await orderService.createOrder(companyId, orderData);

            return newOrder;

        } catch (err) {
            if (!user.customer_id) await client.query('ROLLBACK'); // Rollback promotion if order fails
            throw err;
        } finally {
            client.release();
        }
    },

    async getOrderHistory(companyId, customerId) {
        const query = `
            SELECT order_id, status, order_date, delivery_date, total_amount, notes
            FROM orders
            WHERE company_id = $1 AND customer_id = $2
            ORDER BY created_at DESC
        `;
        const { rows: orders } = await pool.query(query, [companyId, customerId]);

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
