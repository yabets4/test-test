import pool from '../../../loaders/db.loader.js';

export const EcommerceConfigModel = {
    async findByCompany(companyId) {
        const q = `
            SELECT 
                es.*,
                cp.company_logo
            FROM ecommerce_settings es
            LEFT JOIN (
                SELECT company_id, company_logo
                FROM company_profiles
                WHERE company_id = $1
                ORDER BY id DESC
                LIMIT 1
            ) cp ON es.company_id = cp.company_id
            WHERE es.company_id = $1
            LIMIT 1
        `;
        const { rows } = await pool.query(q, [companyId]);
        return rows[0] || null;
    },

    async upsert(companyId, data) {
        const q = `
            INSERT INTO ecommerce_settings (
                company_id, store_name, logo_url, banner_text, 
                contact_email, contact_phone, social_links, 
                currency, is_store_enabled, featured_category_id, 
                theme_config, layout_config, updated_at
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW()
            )
            ON CONFLICT (company_id) DO UPDATE SET
                store_name = EXCLUDED.store_name,
                logo_url = EXCLUDED.logo_url,
                banner_text = EXCLUDED.banner_text,
                contact_email = EXCLUDED.contact_email,
                contact_phone = EXCLUDED.contact_phone,
                social_links = EXCLUDED.social_links,
                currency = EXCLUDED.currency,
                is_store_enabled = EXCLUDED.is_store_enabled,
                featured_category_id = EXCLUDED.featured_category_id,
                theme_config = EXCLUDED.theme_config,
                layout_config = EXCLUDED.layout_config,
                updated_at = NOW()
            RETURNING *;
        `;

        const values = [
            companyId,
            data.store_name || null,
            data.logo_url || null,
            data.banner_text || null,
            data.contact_email || null,
            data.contact_phone || null,
            data.social_links ? (typeof data.social_links === 'string' ? data.social_links : JSON.stringify(data.social_links)) : null,
            data.currency || 'USD',
            data.is_store_enabled !== undefined ? data.is_store_enabled : true,
            data.featured_category_id || null,
            data.theme_config ? (typeof data.theme_config === 'string' ? data.theme_config : JSON.stringify(data.theme_config)) : null,
            data.layout_config ? (typeof data.layout_config === 'string' ? data.layout_config : JSON.stringify(data.layout_config)) : null
        ];

        const { rows } = await pool.query(q, values);
        return rows[0];
    }
};
