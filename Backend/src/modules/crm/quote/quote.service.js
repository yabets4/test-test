import { QuoteModel } from './quote.model.js';

const QuoteService = {
  async getInfo(companyId) {
    if (!companyId) throw new Error('Company ID is required');
    return QuoteModel.getInfo(companyId);
  },

  async getAllLeads(companyId) {
    if (!companyId) throw new Error('Company ID is required');

    // Fetch leads with profiles
    const leadsWithProfiles = await QuoteModel.getAllLeads(companyId);

    // Any additional processing can be done here if needed
    return leadsWithProfiles;
  },

  async list(companyId) {
    if (!companyId) throw new Error("companyId is required");
    return QuoteModel.findAll(companyId);
  },

  // get a single quote with all details
  async get(companyId, quoteId) {
    if (!companyId || !quoteId) throw new Error("companyId & quoteId are required");
    return QuoteModel.findById(companyId, quoteId);
  },

  // create a new quote
  async create(companyId, data, attachments = []) {
    if (!companyId) throw new Error("companyId is required");


    if (data.coupon_code) {
      try {
        const { CouponService } = await import('../../marketing/coupon/coupon.service.js');
        // Calculate total from items if not provided
        const total = data.items ? data.items.reduce((acc, item) => acc + (parseFloat(item.unit_price || item.price || 0) * parseFloat(item.quantity || 1)), 0) : 0;
        const coupon = await CouponService.useCoupon(companyId, data.coupon_code, total);

        if (coupon.discount_type === 'Percentage') {
          data.coupon_discount_amount = total * (coupon.discount_value / 100);
        } else {
          data.coupon_discount_amount = coupon.discount_value;
        }
      } catch (err) {
        throw new Error(`Coupon Validation Failed: ${err.message}`);
      }
    }

    const quote = await QuoteModel.insert(companyId, data);

    // Perform Margin Audit (Background)
    try {
      const { PricingService } = await import('../../product/costing/pricing.service.js');
      await PricingService.auditQuote(companyId, { ...data, quote_id: quote.quote_id, version: quote.version || 1 });
    } catch (auditErr) {
      console.error('Margin Audit failed internally:', auditErr);
    }

    return quote;
  },

  // update a quote
  async update(companyId, quoteId, data) {
    if (!companyId || !quoteId) throw new Error("companyId & quoteId are required");

    if (data.coupon_code) {
      const existing = await this.get(companyId, quoteId);
      // Only validate if coupon changed or wasn't there
      if (existing.coupon_code !== data.coupon_code) {
        try {
          const { CouponService } = await import('../../marketing/coupon/coupon.service.js');
          const total = data.items ? data.items.reduce((acc, item) => acc + (parseFloat(item.unit_price || item.price) * parseFloat(item.quantity)), 0) : (existing.total_amount || 0);
          const coupon = await CouponService.useCoupon(companyId, data.coupon_code, total);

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

    const updatedQuote = await QuoteModel.update(companyId, quoteId, data);

    // Perform Margin Audit (Background)
    try {
      const { PricingService } = await import('../../product/costing/pricing.service.js');
      await PricingService.auditQuote(companyId, updatedQuote);
    } catch (auditErr) {
      console.error('Margin Audit failed internally:', auditErr);
    }

    return updatedQuote;
  },

  // delete a quote
  async remove(companyId, quoteId) {
    if (!companyId || !quoteId) throw new Error("companyId & quoteId are required");
    return QuoteModel.remove(companyId, quoteId);
  },

};

export default QuoteService;