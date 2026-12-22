// Validates that :id route parameter is a positive integer
const validateIdParam = (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: 'Invalid ID parameter. Must be a positive integer.',
        });
    }
    next();
};

module.exports = {
    validateIdParam,
};