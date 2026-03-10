export const validateTemplate = (req, res, next) => {
    const { name, channel, content } = req.body;
    if (!name || !channel || !content) {
        return res.status(400).json({ error: "Name, Channel, and Content are required" });
    }
    next();
};
