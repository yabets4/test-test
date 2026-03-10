import TenantInvoiceModel from './tenantInvoice.model.js';

const model = new TenantInvoiceModel();

export default class TenantInvoiceService {
    static async listAllInvoices() {
        return await model.listAllInvoices();
    }

    static async getInvoicesByCompany(company_id) {
        return await model.getInvoicesByCompany(company_id);
    }

    static async updateInvoiceStatus(id, status) {
        return await model.updateInvoiceStatus(id, status);
    }

    static async issueRefund(invoice_id) {
        // Business logic for refund (e.g., mark as Refunded)
        return await model.updateInvoiceStatus(invoice_id, 'Refunded');
    }
}
