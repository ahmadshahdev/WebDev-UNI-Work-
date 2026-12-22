const { pool } = require("../config/db");

// GET /api/categories — Get all categories
const getAllCategories = async (req, res, next) => {
	try {
		const result = await pool.query(
			"SELECT id, name FROM categories ORDER BY name ASC",
		);
		res.status(200).json(result.rows);
	} catch (err) {
		next(err);
	}
};

// GET /api/categories/:id — Get a single category
const getCategoryById = async (req, res, next) => {
	try {
		const { id } = req.params;
		const result = await pool.query(
			"SELECT id, name FROM categories WHERE id = $1",
			[id],
		);

		if (result.rows.length === 0) {
			return res.status(404).json({ error: "Category not found" });
		}

		res.status(200).json(result.rows[0]);
	} catch (err) {
		next(err);
	}
};

// POST /api/categories — Create a new category
const createCategory = async (req, res, next) => {
	try {
		const { name } = req.body;

		if (!name || !name.trim()) {
			return res.status(400).json({ error: "Category name is required" });
		}

		const result = await pool.query(
			"INSERT INTO categories (name) VALUES ($1) RETURNING id, name",
			[name.trim()],
		);

		res.status(201).json(result.rows[0]);
	} catch (err) {
		next(err);
	}
};

// PUT /api/categories/:id — Update a category name
const updateCategory = async (req, res, next) => {
	try {
		const { id } = req.params;
		const { name } = req.body;

		if (!name || !name.trim()) {
			return res.status(400).json({ error: "Category name is required" });
		}

		const result = await pool.query(
			"UPDATE categories SET name = $1 WHERE id = $2 RETURNING id, name",
			[name.trim(), id],
		);

		if (result.rows.length === 0) {
			return res.status(404).json({ error: "Category not found" });
		}

		res.status(200).json(result.rows[0]);
	} catch (err) {
		next(err);
	}
};

// DELETE /api/categories/:id — Delete a category (blocked if items use it)
const deleteCategory = async (req, res, next) => {
	try {
		const { id } = req.params;
		const result = await pool.query(
			"DELETE FROM categories WHERE id = $1 RETURNING id, name",
			[id],
		);

		if (result.rows.length === 0) {
			return res.status(404).json({ error: "Category not found" });
		}

		res.status(200).json({
			message: "Category deleted successfully",
			deleted: result.rows[0],
		});
	} catch (err) {
		next(err);
	}
};

module.exports = {
	getAllCategories,
	getCategoryById,
	createCategory,
	updateCategory,
	deleteCategory,
};
