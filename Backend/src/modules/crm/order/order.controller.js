import OrderService from './order.service.js';
import { ok, notFound, created, badRequest, internal } from '../../../utils/apiResponse.js';
import { getCompanyNameById } from '../../../middleware/services/company.service.js';
import { generateOrderPDF } from './order.export.js';

const service = new OrderService();

export default class OrderController {
  // GET /orders
  static async getAll(req, res, next) {
    try {
      const prefix = req.auth.companyID;
      const orders = await service.getAllOrders(prefix, req.query);
      return ok(res, orders);
    } catch (e) {
      next(e);
    }
  }

  // GET /orders/:id
  static async getById(req, res, next) {
    try {
      const prefix = req.auth.companyID;
      const order = await service.getOrderById(prefix, req.params.id);
      if (!order) return notFound(res, 'Order not found');
      return ok(res, order);
    } catch (e) {
      next(e);
    }
  }

  // POST /orders
  static async create(req, res, next) {
    const { companyID } = req.auth;
    const body = { ...req.body };

    // Fetch company name to match Multer's folder structure
    const companyName = await getCompanyNameById(companyID) || 'default';
    const safeName = companyName.replace(/[^a-zA-Z0-9-_]/g, '_');

    // Process attachments from req.files
    const attachments = [];
    if (req.files && req.files.length > 0) {
      const descriptions = Array.isArray(req.body.attachment_descriptions)
        ? req.body.attachment_descriptions
        : [req.body.attachment_descriptions].filter(Boolean);

      req.files.forEach((file, index) => {
        if (file.fieldname === 'attachments') {
          attachments.push({
            file_url: `/uploads/${safeName}/orders/${file.filename}`,
            description: descriptions[index] || null
          });
        }
      });
    }

    // Also handle existing_attachments if any (from Quote/Lead)
    if (req.body.existing_attachments) {
      try {
        const existing = typeof req.body.existing_attachments === 'string'
          ? JSON.parse(req.body.existing_attachments)
          : req.body.existing_attachments;
        if (Array.isArray(existing)) {
          attachments.push(...existing);
        }
      } catch (err) {
        console.error("Failed to parse existing_attachments:", err);
      }
    }

    // Ensure orderItems is parsed if it's a string (FormData)
    if (typeof body.orderItems === 'string') {
      try {
        body.orderItems = JSON.parse(body.orderItems);
      } catch (err) {
        console.error("Failed to parse orderItems:", err);
      }
    }

    try {
      const order = await service.createOrder(companyID, { ...body, attachments });
      return created(res, order);
    } catch (error) {
      next(error);
    }
  }

  // PUT /orders/:id
  static async update(req, res, next) {
    const { id: orderId } = req.params;
    const { companyID } = req.auth;
    const body = { ...req.body };

    // Fetch company name
    const companyName = await getCompanyNameById(companyID) || 'default';
    const safeName = companyName.replace(/[^a-zA-Z0-9-_]/g, '_');

    // Process new attachments
    const newAttachments = [];
    if (req.files && req.files.length > 0) {
      const descriptions = Array.isArray(req.body.attachment_descriptions)
        ? req.body.attachment_descriptions
        : [req.body.attachment_descriptions].filter(Boolean);

      req.files.forEach((file, index) => {
        if (file.fieldname === 'attachments') {
          newAttachments.push({
            file_url: `/uploads/${safeName}/orders/${file.filename}`,
            description: descriptions[index] || null
          });
        }
      });
    }

    // Handle attachments list (mix of existing and new)
    let finalAttachments = [];
    if (req.body.attachments) {
      try {
        finalAttachments = typeof req.body.attachments === 'string'
          ? JSON.parse(req.body.attachments)
          : req.body.attachments;
      } catch (err) {
        console.error("Failed to parse attachments:", err);
      }
    }
    if (Array.isArray(finalAttachments)) {
      finalAttachments.push(...newAttachments);
    } else {
      finalAttachments = newAttachments;
    }

    // Ensure orderItems is parsed if it's a string (FormData)
    if (typeof body.orderItems === 'string') {
      try {
        body.orderItems = JSON.parse(body.orderItems);
      } catch (err) {
        console.error("Failed to parse orderItems:", err);
      }
    }

    try {
      const order = await service.updateOrder(companyID, orderId, { ...body, attachments: finalAttachments });
      if (!order) {
        return notFound(res, 'Order not found');
      }
      return ok(res, order);
    } catch (error) {
      next(error);
    }
  }

  // DELETE /orders/:id
  static async delete(req, res, next) {
    try {
      const prefix = req.auth.companyID;
      const success = await service.deleteOrder(prefix, req.params.id);
      if (!success) return notFound(res, 'Order not found');
      return ok(res, { deleted: true });
    } catch (e) {
      next(e);
    }
  }

  // GET /orders/leads-with-quotes
  static async getLeadsWithQuotes(req, res, next) {
    try {
      const { companyID } = req.auth;
      if (!companyID) return badRequest(res, 'Company ID is required');
      const data = await service.getLeadsWithQuotes(companyID);
      return ok(res, data);
    } catch (e) {
      next(e);
    }
  }

  // GET /orders/:id/export
  static async exportOrderPDF(req, res, next) {
    try {
      const { companyID } = req.auth;
      const { id: orderId } = req.params;

      const order = await service.getOrderById(companyID, orderId);
      if (!order) return notFound(res, 'Order not found');

      const companyName = await getCompanyNameById(companyID) || 'Your Company';
      const pdfBuffer = await generateOrderPDF({ ...order, company_name: companyName });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=SalesOrder-${orderId}.pdf`);
      return res.status(200).send(pdfBuffer);
    } catch (err) {
      console.error('Order Export Error:', err);
      return internal(res, 'Failed to generate Sales Order PDF');
    }
  }

  // POST /orders/:id/payments
  static async addPayment(req, res, next) {
    try {
      const { companyID } = req.auth;
      const { id: orderId } = req.params;
      const paymentData = {
        ...req.body,
        order_id: orderId,
        date: req.body.paymentDate || req.body.date // ensure date is passed for TransactionManager
      };

      const result = await service.addPaymentToOrder(companyID, orderId, paymentData, req.auth.id || req.auth.userID || 'system');
      return created(res, result);
    } catch (e) {
      next(e);
    }
  }
}
