import { Router } from "express";
import {
    getCoupons,
    getCoupon,
    createCoupon,
    updateCoupon,
    deleteCoupon,
    validateCoupon
} from "./coupon.controller.js";
import permission from "../../../middleware/permission.middleware.js";

const r = Router();

const canRead = permission(['marketing.coupons.read', 'marketing.coupons.manage']);
const canManage = permission('marketing.coupons.manage');

r.get("/", canRead, getCoupons);
r.get("/:id", canRead, getCoupon);
r.post("/", canManage, createCoupon);
r.put("/:id", canManage, updateCoupon);
r.delete("/:id", canManage, deleteCoupon);

r.post("/validate", canRead, validateCoupon);

export default r;
