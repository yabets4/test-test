export const validateReferral = (req, res, next) => {
    const { referrer_id, referral_code } = req.body;
    if (!referrer_id || !referral_code) {
        return res.status(400).json({ error: "Referrer ID and Referral Code are required" });
    }
    next();
};
