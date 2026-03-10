// Validation logic for campaigns could be added here (e.g., using Joi or custom logic)
// For now, keeping it simple to match the pattern.

export const validateCampaign = (req, res, next) => {
    const { name, type } = req.body;
    if (!name || !type) {
        return res.status(400).json({ error: "Name and Type are required" });
    }
    next();
};
