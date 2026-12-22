const { pool } = require('../config/db');

// GET /api/users — Get all users
const getAllUsers = async (req, res, next) => {
    try {
        const result = await pool.query(
            'SELECT id, full_name, email, phone, role FROM users ORDER BY full_name ASC'
        );
        res.status(200).json(result.rows);
    } catch (err) {
        next(err);
    }
};

// GET /api/users/:id — Get a single user
const getUserById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT id, full_name, email, phone, role FROM users WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        next(err);
    }
};

// POST /api/users — Register/create a user
const createUser = async (req, res, next) => {
    try {
        const { full_name, email, phone, role } = req.body;

        if (!full_name || !email) {
            return res.status(400).json({ error: 'full_name and email are required' });
        }

        if (role && !['student', 'admin'].includes(role)) {
            return res.status(400).json({ error: "role must be 'student' or 'admin'" });
        }

        const result = await pool.query(
            `INSERT INTO users (full_name, email, phone, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, full_name, email, phone, role`,
            [full_name.trim(), email.trim().toLowerCase(), phone || null, role || 'student']
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        next(err);
    }
};

// DELETE /api/users/:id — Delete a user
const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM users WHERE id = $1 RETURNING id, full_name',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.status(200).json({
            message: 'User deleted successfully',
            deleted: result.rows[0],
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    deleteUser,
};