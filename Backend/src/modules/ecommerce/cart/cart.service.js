import pool from '../../../loaders/db.loader.js';

export const CartService = {
    async getOrCreateOpenOpportunity(companyId, leadId) {
        // Find an open opportunity for this lead in the ecommerce channel
        const findQuery = `
            SELECT opportunity_id 
            FROM opportunities 
            WHERE company_id = $1 
            AND lead_id = $2 
            AND channel = 'ecommerce'
            ORDER BY created_at DESC 
            LIMIT 1
        `;
        const { rows } = await pool.query(findQuery, [companyId, leadId]);

        if (rows.length > 0) {
            return rows[0].opportunity_id;
        }

        // Create a new opportunity if none exists
        // First get next opportunity number
        const nextOpRes = await pool.query(
            `UPDATE companies 
             SET next_opportunity_number = COALESCE(next_opportunity_number, 0) + 1 
             WHERE company_id = $1 
             RETURNING next_opportunity_number`,
            [companyId]
        );
        const nextOpNum = nextOpRes.rows[0].next_opportunity_number;
        const opportunityId = `OPP-${String(nextOpNum).padStart(3, '0')}`;

        await pool.query(
            `INSERT INTO opportunities (
                company_id, opportunity_id, title, lead_id, channel, service_requested, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
            [
                companyId,
                opportunityId,
                'Ecommerce Cart',
                leadId,
                'ecommerce',
                'Ecommerce Inquiry'
            ]
        );

        return opportunityId;
    },

    async addToCart(companyId, leadId, itemData) {
        const opportunityId = await this.getOrCreateOpenOpportunity(companyId, leadId);
        const { product_id, variant_id, quantity = 1, config = {} } = itemData;

        // Check if item already exists in this opportunity
        const checkQuery = `
            SELECT id, quantity FROM opportunity_items 
            WHERE company_id = $1 AND opportunity_id = $2 AND product_id = $3
            ${variant_id ? 'AND variant_id = $4' : 'AND variant_id IS NULL'}
        `;
        const checkParams = variant_id ? [companyId, opportunityId, product_id, variant_id] : [companyId, opportunityId, product_id];
        const { rows } = await pool.query(checkQuery, checkParams);

        if (rows.length > 0) {
            // Update quantity
            await pool.query(
                `UPDATE opportunity_items SET quantity = quantity + $1, updated_at = NOW() WHERE id = $2`,
                [quantity, rows[0].id]
            );
        } else {
            // Fetch estimated price from product table
            const priceRes = await pool.query(
                `SELECT price FROM products WHERE company_id = $1 AND product_id = $2`,
                [companyId, product_id]
            );
            const estimatedPrice = priceRes.rows[0]?.price || 0;

            // Insert new item
            await pool.query(
                `INSERT INTO opportunity_items (
                    company_id, opportunity_id, product_id, variant_id, quantity, config, estimated_price, created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
                [companyId, opportunityId, product_id, variant_id, quantity, JSON.stringify(config), estimatedPrice]
            );
        }

        return this.getCart(companyId, leadId);
    },

    async getCart(companyId, leadId) {
        const opportunityId = await this.getOrCreateOpenOpportunity(companyId, leadId);

        const query = `
            SELECT 
                oi.id, oi.product_id, oi.variant_id, oi.quantity, oi.config, oi.estimated_price,
                p.product_name, p.sku, pp.image_url
            FROM opportunity_items oi
            JOIN products p ON oi.company_id = p.company_id AND oi.product_id = p.product_id
            LEFT JOIN product_profile pp ON p.company_id = pp.company_id AND p.product_id = pp.product_id
            WHERE oi.company_id = $1 AND oi.opportunity_id = $2
        `;
        const { rows: items } = await pool.query(query, [companyId, opportunityId]);

        const total = items.reduce((sum, item) => sum + (parseFloat(item.estimated_price) * item.quantity), 0);

        return {
            opportunity_id: opportunityId,
            items,
            total_amount: total
        };
    },

    async removeFromCart(companyId, leadId, itemId) {
        const opportunityId = await this.getOrCreateOpenOpportunity(companyId, leadId);

        await pool.query(
            `DELETE FROM opportunity_items WHERE company_id = $1 AND opportunity_id = $2 AND id = $3`,
            [companyId, opportunityId, itemId]
        );

        return this.getCart(companyId, leadId);
    },

    async updateQuantity(companyId, leadId, itemId, quantity) {
        const opportunityId = await this.getOrCreateOpenOpportunity(companyId, leadId);

        if (quantity <= 0) {
            return this.removeFromCart(companyId, leadId, itemId);
        }

        await pool.query(
            `UPDATE opportunity_items SET quantity = $1, updated_at = NOW() 
             WHERE company_id = $2 AND opportunity_id = $3 AND id = $4`,
            [quantity, companyId, opportunityId, itemId]
        );

        return this.getCart(companyId, leadId);
    }
};
