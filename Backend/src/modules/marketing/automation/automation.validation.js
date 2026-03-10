export const validateAutomationRule = (req, res, next) => {
    const { name, trigger_type } = req.body;
    if (!name || !trigger_type) {
        return res.status(400).json({ error: "Name and Trigger Type are required" });
    }
    next();
};
