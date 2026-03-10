import pool from '../../../loaders/db.loader.js';
import OrderService from '../../crm/order/order.service.js';

export const CheckoutService = {
    async promoteLeadToCustomer(client, companyId, leadId) {
        // 1. Check if lead already has customer_id
        const res = await client.query(
            `SELECT customer_id FROM leads WHERE company_id = $1 AND lead_id = $2`,
            [companyId, leadId]
        );
        let customerId = res.rows[0]?.customer_id;
        if (customerId) return customerId;

        // 2. Generate Customer ID
        const nextCusRes = await client.query(
            `UPDATE companies 
             SET next_customer_number = COALESCE(next_customer_number, 0) + 1 
             WHERE company_id = $1 
             RETURNING next_customer_number`,
            [companyId]
        );
        const nextNum = nextCusRes.rows[0].next_customer_number;
        customerId = `CUS-${String(nextNum).padStart(2, "0")}`;

        // 3. Create Customer Record
        await client.query(
            `INSERT INTO customers (company_id, customer_id) 
             VALUES ($1, $2)`,
            [companyId, customerId]
        );

        // 4. Create Customer Profile from Lead Profile
        const lpRes = await client.query(
            `SELECT l.name, l.email, l.primary_phone as phone, l.billing_address as address 
             FROM leads l
             WHERE l.company_id = $1 AND l.lead_id = $2`,
            [companyId, leadId]
        );
        const lp = lpRes.rows[0];
        if (lp) {
            await client.query(
                `INSERT INTO customer_profiles (
                    company_id, customer_id, name, email, phone, billing_address, customer_type, created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, 'Individual', NOW())`,
                [companyId, customerId, lp.name, lp.email, lp.phone, lp.address || '']
            );
        }

        // 5. Update Lead
        await client.query(
            `UPDATE leads SET customer_id = $1 WHERE company_id = $2 AND lead_id = $3`,
            [customerId, companyId, leadId]
        );

        return customerId;
    },

    async createQuote(companyId, leadId, opportunityId) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const customerId = await this.promoteLeadToCustomer(client, companyId, leadId);

            // 1. Get next quote number
            const nextQuoRes = await client.query(
                `UPDATE companies 
                 SET next_quote_number = COALESCE(next_quote_number, 0) + 1 
                 WHERE company_id = $1 
                 RETURNING next_quote_number`,
                [companyId]
            );
            const nextQuoNum = nextQuoRes.rows[0].next_quote_number;
            const quoteId = `QUO-${String(nextQuoNum).padStart(3, '0')}`;

            // 2. Insert Quote Snapshot
            // We fetch total from opportunity_items
            const itemsRes = await client.query(
                `SELECT oi.*, p.product_name, p.sku 
                 FROM opportunity_items oi
                 JOIN products p ON oi.company_id = p.company_id AND oi.product_id = p.product_id
                 WHERE oi.company_id = $1 AND oi.opportunity_id = $2`,
                [companyId, opportunityId]
            );
            const items = itemsRes.rows;
            const total = items.reduce((sum, item) => sum + (parseFloat(item.estimated_price) * item.quantity), 0);

            await client.query(
                `INSERT INTO quotes (
                    company_id, quote_id, opportunity_id, lead_id, customer_id, 
                    service_inquired, total_amount, status, expiration_date, created_at,
                    payment_terms, delivery_terms
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'Pending Acceptance', NOW() + interval '7 days', NOW(), 'Net 30', 'Standard')`,
                [companyId, quoteId, opportunityId, leadId, customerId, 'Ecommerce Purchase', total]
            );

            // 3. Insert Quote Items
            for (const item of items) {
                await client.query(
                    `INSERT INTO quote_items (
                        company_id, quote_id, product_id, sku, product_name, quantity, unit_price, created_at
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
                    [companyId, quoteId, item.product_id, item.sku, item.product_name, item.quantity, item.estimated_price]
                );
            }

            // 4. Update Opportunity status
            await client.query(
                `UPDATE opportunities SET service_requested = 'Quote Generated', updated_at = NOW() 
                 WHERE company_id = $1 AND opportunity_id = $2`,
                [companyId, opportunityId]
            );

            await client.query('COMMIT');
            return quoteId;
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    },

    async placeOrder(companyId, quoteId) {
        // Convert Quote to Sales Order
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // 1. Fetch Quote Details
            const quoteRes = await client.query(
                `SELECT * FROM quotes WHERE company_id = $1 AND quote_id = $2`,
                [companyId, quoteId]
            );
            const quote = quoteRes.rows[0];
            if (!quote) throw new Error('Quote not found');

            // 2. Fetch Quote Items
            const itemsRes = await client.query(
                `SELECT * FROM quote_items WHERE company_id = $1 AND quote_id = $2`,
                [companyId, quoteId]
            );
            const quoteItems = itemsRes.rows;

            // 3. Create Sales Order Payload
            const orderData = {
                customer_id: quote.customer_id,
                lead_id: quote.lead_id,
                quote_id: quote.quote_id,
                opportunity_id: quote.opportunity_id,
                status: 'Confirmed',
                order_date: new Date(),
                total_amount: quote.total_amount,
                notes: 'Order via Ecommerce Checkout',
                orderItems: quoteItems.map(item => ({
                    product_id: item.product_id,
                    name: item.product_name,
                    sku: item.sku,
                    quantity: item.quantity,
                    unit_price: item.unit_price
                }))
            };

            const orderService = new OrderService();
            const newOrder = await orderService.createOrder(companyId, orderData);

            // 4. Update Quote status
            await client.query(
                `UPDATE quotes SET status = 'Accepted', updated_at = NOW() 
                 WHERE company_id = $1 AND quote_id = $2`,
                [companyId, quoteId]
            );

            // 5. Update Opportunity status
            if (quote.opportunity_id) {
                await client.query(
                    `UPDATE opportunities SET service_requested = 'Order Placed', updated_at = NOW() 
                     WHERE company_id = $1 AND opportunity_id = $2`,
                    [companyId, quote.opportunity_id]
                );
            }

            await client.query('COMMIT');
            return newOrder;
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }
};
