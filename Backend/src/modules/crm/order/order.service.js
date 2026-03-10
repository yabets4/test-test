import { OrderModel } from './order.model.js';
import { TransactionManager } from '../../finance/transaction.manager.js';

export default class OrderService {
  async addPaymentToOrder(companyId, orderId, paymentData, user) {
    return TransactionManager.handleEvent(companyId, 'SALES_ORDER_PAYMENT_CREATE', paymentData, user);
  }

  async getAllOrders(prefix, options) {
    return OrderModel.findAll(prefix, options);
  }

  async getOrderById(prefix, orderId) {
    return OrderModel.findById(prefix, orderId);
  }

  async createOrder(prefix, data) {
    if (data.coupon_code) {
      try {
        const { CouponService } = await import('../../marketing/coupon/coupon.service.js');
        const coupon = await CouponService.useCoupon(prefix, data.coupon_code, data.totalAmount || data.total_amount);

        // Calculate discount if not provided
        if (!data.coupon_discount_amount) {
          if (coupon.discount_type === 'Percentage') {
            data.coupon_discount_amount = (data.totalAmount || data.total_amount) * (coupon.discount_value / 100);
          } else {
            data.coupon_discount_amount = coupon.discount_value;
          }
        }
      } catch (err) {
        throw new Error(`Coupon Validation Failed: ${err.message}`);
      }
    }
    const order = await OrderModel.create(prefix, data);

    // Revenue Attribution Integration
    if (order.campaign_id && order.total_amount > 0) {
      try {
        const { CampaignService } = await import('../../marketing/campaign/campaign.service.js');
        await CampaignService.recordConversion(prefix, order.campaign_id, order.total_amount);
      } catch (err) {
        console.error('Failed to attribute revenue to campaign:', err);
      }
    }

    return order;
  }

  async updateOrder(prefix, orderId, data) {
    const existing = await this.getOrderById(prefix, orderId);
    if (existing.status === 'Fulfilled' && data.status === 'Fulfilled') {
      throw new Error('This order has already been fulfilled.');
    }

    if (data.coupon_code) {
      if (existing.coupon_code !== data.coupon_code) {
        try {
          const { CouponService } = await import('../../marketing/coupon/coupon.service.js');
          const total = data.totalAmount || data.total_amount || existing.total_amount;
          const coupon = await CouponService.useCoupon(prefix, data.coupon_code, total);

          if (coupon.discount_type === 'Percentage') {
            data.coupon_discount_amount = total * (coupon.discount_value / 100);
          } else {
            data.coupon_discount_amount = coupon.discount_value;
          }
        } catch (err) {
          throw new Error(`Coupon Validation Failed: ${err.message}`);
        }
      }
    }
    const order = await OrderModel.update(prefix, orderId, data);

    // Trigger Automation if Order is Completed
    if (order && order.status === 'Completed') {
      try {
        const { AutomationService } = await import('../../marketing/automation/automation.service.js');
        await AutomationService.processEvent(prefix, 'OrderCompleted', order);
      } catch (err) {
        console.error('[Service] Automation trigger failed for order:', err);
      }
    }

    return order;
  }

  async deleteOrder(prefix, orderId) {
    return OrderModel.remove(prefix, orderId);
  }

  async getLeadsWithQuotes(companyId) {
    return OrderModel.getLeadsWithQuotes(companyId);
  }
}
