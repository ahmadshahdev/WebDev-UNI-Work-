const { pool } = require('../config/db');

// GET /api/items — Get all items (supports ?type=, ?category_id=, ?status=, ?search=)
const getAllItems = async (req, res, next) => {
    try {
        const { type, category_id, status, search } = req.query;
        const conditions = [];
        const values = [];

        if (type) {
            values.push(type);
            conditions.push(`i.item_type = $${values.length}`);
        }
        if (category_id) {
            values.push(category_id);
            conditions.push(`i.category_id = $${values.length}`);
        }
        if (status) {
            values.push(status);
            conditions.push(`i.status = $${values.length}`);
        }
        if (search) {
            values.push(`%${search.trim()}%`);
            conditions.push(`(i.title ILIKE $${values.length} OR i.description ILIKE $${values.length} OR i.location ILIKE $${values.length})`);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        const result = await pool.query(
            `SELECT 
                i.id, i.title, i.description, i.item_type, i.location, 
                i.event_date, i.status, i.user_id, i.category_id,
                u.full_name AS reporter_name, u.email AS reporter_email,
                c.name AS category_name
             FROM items i
             JOIN users u ON i.user_id = u.id
             JOIN categories c ON i.category_id = c.id
             ${whereClause}
             ORDER BY i.event_date DESC, i.id DESC`,
            values
        );

        res.status(200).json(result.rows);
    } catch (err) {
        next(err);
    }
};

// GET /api/items/:id — Get a single item with reporter & category details
const getItemById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT 
                i.id, i.title, i.description, i.item_type, i.location, 
                i.event_date, i.status, i.user_id, i.category_id,
                u.full_name AS reporter_name, u.email AS reporter_email, u.phone AS reporter_phone,
                c.name AS category_name
             FROM items i
             JOIN users u ON i.user_id = u.id
             JOIN categories c ON i.category_id = c.id
             WHERE i.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Item not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        next(err);
    }
};

// POST /api/items — Create a new lost/found report
const createItem = async (req, res, next) => {
    try {
        const { user_id, category_id, title, description, item_type, location, event_date } = req.body;

        if (!user_id || !category_id || !title || !description || !item_type || !location || !event_date) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        if (!['lost', 'found'].includes(item_type)) {
            return res.status(400).json({ error: "item_type must be 'lost' or 'found'" });
        }

        const result = await pool.query(
            `INSERT INTO items (user_id, category_id, title, description, item_type, location, event_date)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [user_id, category_id, title.trim(), description.trim(), item_type, location.trim(), event_date]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        next(err);
    }
};

// PUT /api/items/:id — Update item details or status
const updateItem = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { category_id, title, description, item_type, location, event_date, status } = req.body;

        if (item_type && !['lost', 'found'].includes(item_type)) {
            return res.status(400).json({ error: "item_type must be 'lost' or 'found'" });
        }

        if (status && !['open', 'claimed', 'returned'].includes(status)) {
            return res.status(400).json({ error: "status must be 'open', 'claimed', or 'returned'" });
        }

        const result = await pool.query(
            `UPDATE items
             SET category_id = COALESCE($1, category_id),
                 title = COALESCE($2, title),
                 description = COALESCE($3, description),
                 item_type = COALESCE($4, item_type),
                 location = COALESCE($5, location),
                 event_date = COALESCE($6, event_date),
                 status = COALESCE($7, status)
             WHERE id = $8
             RETURNING *`,
            [
                category_id || null,
                title ? title.trim() : null,
                description ? description.trim() : null,
                item_type || null,
                location ? location.trim() : null,
                event_date || null,
                status || null,
                id,
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Item not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        next(err);
    }
};

// DELETE /api/items/:id — Delete an item (cascades to its claims)
const deleteItem = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM items WHERE id = $1 RETURNING id, title',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Item not found' });
        }

        res.status(200).json({
            message: 'Item deleted successfully',
            deleted: result.rows[0],
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getAllItems,
    getItemById,
    createItem,
    updateItem,
    deleteItem,
};