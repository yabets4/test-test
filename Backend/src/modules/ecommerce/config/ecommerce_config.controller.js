import { EcommerceConfigService } from './ecommerce_config.service.js';

export const EcommerceConfigController = {
    async getConfig(req, res) {
        try {
            const companyId = req.auth.company_id || 'comp-002'; // Fallback for safety
            const config = await EcommerceConfigService.getConfig(companyId);
            res.json({ success: true, data: config });
        } catch (error) {
            console.error('Error fetching ecommerce config:', error);
            res.status(500).json({ success: false, message: 'Internal Server Error' });
        }
    },

    async updateConfig(req, res) {
        try {
            const companyId = req.auth.company_id || 'comp-002';
            const data = req.body;
            const updated = await EcommerceConfigService.updateConfig(companyId, data);
            res.json({ success: true, data: updated, message: 'Configuration updated successfully' });
        } catch (error) {
            console.error('Error updating ecommerce config:', error);
            res.status(500).json({ success: false, message: 'Internal Server Error' });
        }
    },

    async getPublicConfig(req, res) {
        try {
            const companyId = req.query.companyId || 'comp-002';
            const config = await EcommerceConfigService.getConfig(companyId);

            // Strip sensitive or irrelevant data
            const { id, company_id, created_at, updated_at, ...publicConfig } = config;

            res.json({ success: true, data: publicConfig });
        } catch (error) {
            console.error('Error fetching public ecommerce config:', error);
            res.status(500).json({ success: false, message: 'Internal Server Error' });
        }
    },

    async listPublicShops(req, res) {
        try {
            const shops = await EcommerceConfigService.listPublicShops();
            res.json({ success: true, data: shops });
        } catch (error) {
            console.error('Error listing public shops:', error);
            res.status(500).json({ success: false, message: 'Internal Server Error' });
        }
    }
};
