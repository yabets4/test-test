import { EcommerceConfigModel } from './ecommerce_config.model.js';

export const EcommerceConfigService = {
    async getConfig(companyId) {
        let config = await EcommerceConfigModel.findByCompany(companyId);

        // If no config or if logo is missing, try to fetch it from company_profiles anyway
        if (!config) {
            // Fetch logo from company_profiles if settings record doesn't exist
            const { default: CompanyProfileModel } = await import('../../systemAdmin/companyProfile/companyProfile.model.js');
            const cpModel = new CompanyProfileModel();
            const cp = await cpModel.findCompanyById(companyId);

            return {
                company_id: companyId,
                store_name: cp?.company_name || 'My Store',
                logo_url: cp?.company_logo || null,
                company_logo: cp?.company_logo || null,
                banner_text: null,
                contact_email: null,
                contact_phone: null,
                social_links: { facebook: "", instagram: "", twitter: "", linkedin: "" },
                currency: 'USD',
                is_store_enabled: true,
                featured_category_id: null,
                theme_config: { primary_color: "#4F46E5", secondary_color: "#9333EA" }
            };
        }
        return config;
    },

    async updateConfig(companyId, data) {
        return await EcommerceConfigModel.upsert(companyId, data);
    },

    async listPublicShops() {
        // Fetch all enabled ecommerce shops with company details
        const { rows } = await pool.query(`
            SELECT 
                es.company_id,
                es.store_name,
                cp.company_name,
                cp.company_logo
            FROM ecommerce_settings es
            JOIN (
                SELECT DISTINCT ON (company_id) company_id, company_name, company_logo
                FROM company_profiles
                ORDER BY company_id, id DESC
            ) cp ON es.company_id = cp.company_id
            WHERE es.is_store_enabled = TRUE
        `);
        return rows;
    }
};
