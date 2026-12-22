// Centralized error-handling middleware (must have 4 parameters: err, req, res, next)
const errorHandler = (err, req, res, next) => {
    console.error(`[ERROR] ${req.method} ${req.originalUrl} ->`, err.message);

    // 1. PostgreSQL: Invalid input syntax (e.g. passing "abc" for an integer :id)
    if (err.code === '22P02') {
        return res.status(400).json({
            error: 'Invalid input format. Please check the ID or data type.',
        });
    }

    // 2. PostgreSQL: Unique constraint violation (e.g. duplicate email, category, or claim)
    if (err.code === '23505') {
        return res.status(409).json({
            error: 'Duplicate record. This entry already exists.',
        });
    }

    // 3. PostgreSQL: Foreign key violation (e.g. invalid user_id/category_id, or deleting a category in use)
    if (err.code === '23503') {
        return res.status(400).json({
            error: 'Referenced record does not exist, or this record is currently in use by another table.',
        });
    }

    // 4. PostgreSQL: CHECK constraint violation (e.g. invalid item_type or status)
    if (err.code === '23514') {
        return res.status(400).json({
            error: 'One or more field values are not allowed.',
        });
    }

    // 5. Fallback for any other unexpected server error
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        error: err.message || 'Internal Server Error',
    });
};

module.exports = errorHandler;