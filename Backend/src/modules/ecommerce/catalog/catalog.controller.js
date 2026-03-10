import { CatalogService } from './catalog.service.js';
import { ok, badRequest, notFound } from '../../../utils/apiResponse.js';

export const CatalogController = {
    async getProducts(req, res) {
        try {
            const companyId = req.auth?.companyID || req.query.companyId;
            if (!companyId) return badRequest(res, 'Company ID required');

            const filters = req.query;
            const products = await CatalogService.getProducts(companyId, filters);
            return ok(res, products);
        } catch (err) {
            console.error('Error fetching products:', err);
            return badRequest(res, 'Failed to fetch products');
        }
    },

    async getProductById(req, res) {
        try {
            const companyId = req.auth?.companyID || req.query.companyId;
            if (!companyId) return badRequest(res, 'Company ID required');

            const { id } = req.params;
            const product = await CatalogService.getProductById(companyId, id);
            if (!product) return notFound(res, 'Product not found');
            return ok(res, product);
        } catch (err) {
            console.error('Error fetching product:', err);
            return badRequest(res, 'Failed to fetch product');
        }
    }
};
