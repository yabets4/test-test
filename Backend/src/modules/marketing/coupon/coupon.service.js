import { CouponModel } from "./coupon.model.js";

export const CouponService = {
    async list(companyId) {
        return await CouponModel.findAll(companyId);
    },

    async get(companyId, couponId) {
        return await CouponModel.findById(companyId, couponId);
    },

    async create(companyId, data) {
        if (!data.code || !data.discount_type || !data.discount_value) {
            throw new Error("Coupon code, discount type, and value are required");
        }
        return await CouponModel.insert(companyId, data);
    },

    async update(companyId, couponId, data) {
        return await CouponModel.update(companyId, couponId, data);
    },

    async delete(companyId, couponId) {
        return await CouponModel.remove(companyId, couponId);
    },

    async validateCoupon(companyId, code, purchaseAmount) {
        const coupon = await CouponModel.findByCode(companyId, code);
        if (!coupon) throw new Error("Invalid or inactive coupon code");

        const now = new Date();
        if (coupon.valid_from && now < new Date(coupon.valid_from)) throw new Error("Coupon is not yet valid");
        if (coupon.valid_until && now > new Date(coupon.valid_until)) throw new Error("Coupon has expired");

        if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) throw new Error("Coupon usage limit reached");
        if (purchaseAmount < coupon.min_purchase_amount) throw new Error(`Minimum purchase amount of ${coupon.min_purchase_amount} required`);

        return coupon;
    },

    async useCoupon(companyId, code, purchaseAmount) {
        const coupon = await this.validateCoupon(companyId, code, purchaseAmount);
        await CouponModel.incrementUsage(companyId, coupon.coupon_id);
        return coupon;
    }
};
