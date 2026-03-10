import { CouponService } from "./coupon.service.js";
import { ok, badRequest, notFound } from "../../../utils/apiResponse.js";

export async function getCoupons(req, res) {
    try {
        const { companyID } = req.auth;
        const coupons = await CouponService.list(companyID);
        return ok(res, coupons);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function getCoupon(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const coupon = await CouponService.get(companyID, id);
        if (!coupon) return notFound(res, "Coupon not found");
        return ok(res, coupon);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function createCoupon(req, res) {
    try {
        const { companyID } = req.auth;
        const coupon = await CouponService.create(companyID, req.body);
        return ok(res, coupon);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function updateCoupon(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const updated = await CouponService.update(companyID, id, req.body);
        if (!updated) return notFound(res, "Coupon not found");
        return ok(res, updated);
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function deleteCoupon(req, res) {
    try {
        const { companyID } = req.auth;
        const { id } = req.params;
        const deleted = await CouponService.delete(companyID, id);
        if (!deleted) return notFound(res, "Coupon not found");
        return ok(res, { message: "Coupon deleted" });
    } catch (err) {
        return badRequest(res, err.message);
    }
}

export async function validateCoupon(req, res) {
    try {
        const { companyID } = req.auth;
        const { code, amount } = req.body;
        const coupon = await CouponService.validateCoupon(companyID, code, amount);
        return ok(res, coupon);
    } catch (err) {
        return badRequest(res, err.message);
    }
}
