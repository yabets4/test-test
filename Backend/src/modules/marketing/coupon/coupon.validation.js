export const validateCouponInput = (req, res, next) => {
    const { code, discount_type, discount_value } = req.body;
    if (!code || !discount_type || !discount_value) {
        return res.status(400).json({ error: "Code, Discount Type, and Discount Value are required" });
    }
    next();
};
