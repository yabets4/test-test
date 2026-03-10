import pool from '../../../loaders/db.loader.js';

export const CatalogService = {
    async getProducts(companyId, { category, search, page = 1, limit = 20 }) {
        const offset = (page - 1) * limit;
        let query = `
        SELECT 
          p.*,
          pp.image_url,
          pp.media
        FROM products p
        LEFT JOIN product_profile pp ON p.product_id = pp.product_id AND p.company_id = pp.company_id
        WHERE p.company_id = $1 AND p.status = 'Active'
      `;
        const params = [companyId];
        let paramIndex = 2;

        if (category) {
            query += ` AND (p.category_id = $${paramIndex} OR p.category = $${paramIndex})`;
            params.push(category);
            paramIndex++;
        }

        if (search) {
            query += ` AND (p.product_name ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
            params.push(`%${search}%`);
            paramIndex++;
        }

        query += ` ORDER BY p.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
        params.push(limit, offset);

        const result = await pool.query(query, params);
        return result.rows;
    },

    async getProductById(companyId, productId) {
        const query = `
        SELECT 
          p.*,
          pp.image_url,
          pp.media,
          pp.specifications,
          pp.description as long_description,
          (
            SELECT json_agg(json_build_object(
              'design_id', d.design_id,
              'design_name', d.design_name,
              'image_url', d.image_url,
              'image_urls', d.image_urls
            ))
            FROM designs d
            WHERE d.company_id = p.company_id AND d.product_id = p.product_id
          ) as designs
        FROM products p
        LEFT JOIN product_profile pp ON p.product_id = pp.product_id AND p.company_id = pp.company_id
        WHERE p.company_id = $1 AND p.product_id = $2
      `;
        const result = await pool.query(query, [companyId, productId]);
        return result.rows[0];
    }
};
