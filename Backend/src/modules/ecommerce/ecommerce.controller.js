import * as EcommerceService from './ecommerce.service.js';
import { ok, badRequest, notFound } from '../../utils/apiResponse.js';

export const getProducts = async (req, res) => {
    try {
        const companyId = req.auth.companyID;
        const filters = req.query; // category, search, page, limit
        const products = await EcommerceService.getProducts(companyId, filters);
        return ok(res, products);
    } catch (err) {
        console.error('Error fetching products:', err);
        return badRequest(res, 'Failed to fetch products');
    }
};

export const getProductById = async (req, res) => {
    try {
        const companyId = req.auth.companyID;
        const { id } = req.params;
        const product = await EcommerceService.getProductById(companyId, id);
        if (!product) return notFound(res, 'Product not found');
        return ok(res, product);
    } catch (err) {
        console.error('Error fetching product:', err);
        return badRequest(res, 'Failed to fetch product');
    }
};

export const getCompanyInfo = async (req, res) => {
    try {
        const companyId = req.auth.companyID;
        const info = await EcommerceService.getCompanyInfo(companyId);
        return ok(res, info);
    } catch (err) {
        console.error('Error fetching company info:', err);
        return badRequest(res, 'Failed to fetch company info');
    }
};

export const getProfile = async (req, res) => {
    try {
        const companyId = req.auth.companyID;
        const customerId = req.auth.user; // For customers, req.auth.user is the customer_id
        const profile = await EcommerceService.getProfile(companyId, customerId);
        return ok(res, profile);
    } catch (err) {
        console.error('Error fetching profile:', err);
        return badRequest(res, 'Failed to fetch profile');
    }
};

export const createQuoteRequest = async (req, res) => {
    try {
        const companyId = req.auth.companyID;
        const customerId = req.auth.user;
        const data = req.body;

        const result = await EcommerceService.createQuoteRequest(companyId, customerId, data);
        return ok(res, result);
    } catch (err) {
        console.error('Error creating quote request:', err);
        return badRequest(res, err.message || 'Failed to create quote request');
    }
};

export default {
    getProducts,
    getProductById,
    getCompanyInfo,
    getProfile,
    createQuoteRequest
};
