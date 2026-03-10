import service from './tenantInvoice.service.js';
import { ok, notFound } from '../../../utils/apiResponse.js';

export default class TenantInvoiceController {
    static async listAllInvoices(req, res, next) {
        try {
            const data = await service.listAllInvoices();
            return ok(res, data);
        } catch (e) {
            next(e);
        }
    }

    static async getCompanyInvoices(req, res, next) {
        try {
            const { companyId } = req.params;
            const data = await service.getInvoicesByCompany(companyId);
            return ok(res, data);
        } catch (e) {
            next(e);
        }
    }

    static async updateStatus(req, res, next) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            const data = await service.updateInvoiceStatus(id, status);
            if (!data) return notFound(res, 'Invoice not found');
            return ok(res, data);
        } catch (e) {
            next(e);
        }
    }

    static async issueRefund(req, res, next) {
        try {
            const { id } = req.params;
            const data = await service.issueRefund(id);
            if (!data) return notFound(res, 'Invoice not found');
            return ok(res, data);
        } catch (e) {
            next(e);
        }
    }
}
