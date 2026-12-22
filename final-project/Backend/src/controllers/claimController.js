const { pool } = require('../config/db');

// GET /api/claims — Get all claims (supports ?item_id=, ?status=)
const getAllClaims = async (req, res, next) => {
    try {
        const { item_id, status } = req.query;
        const conditions = [];
        const values = [];

        if (item_id) {
            values.push(item_id);
            conditions.push(`cl.item_id = $${values.length}`);
        }
        if (status) {
            values.push(status);
            conditions.push(`cl.status = $${values.length}`);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        const result = await pool.query(
            `SELECT 
                cl.id, cl.item_id, cl.claimant_id, cl.proof_description, cl.status, cl.created_at,
                i.title AS item_title, i.item_type,
                u.full_name AS claimant_name, u.email AS claimant_email
             FROM claims cl
             JOIN items i ON cl.item_id = i.id
             JOIN users u ON cl.claimant_id = u.id
             ${whereClause}
             ORDER BY cl.created_at DESC`,
            values
        );

        res.status(200).json(result.rows);
    } catch (err) {
        next(err);
    }
};

// GET /api/claims/:id — Get a single claim
const getClaimById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            `SELECT 
                cl.id, cl.item_id, cl.claimant_id, cl.proof_description, cl.status, cl.created_at,
                i.title AS item_title, i.item_type,
                u.full_name AS claimant_name, u.email AS claimant_email
             FROM claims cl
             JOIN items i ON cl.item_id = i.id
             JOIN users u ON cl.claimant_id = u.id
             WHERE cl.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Claim not found' });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        next(err);
    }
};

// POST /api/claims — Submit a new ownership claim
const createClaim = async (req, res, next) => {
    try {
        const { item_id, claimant_id, proof_description } = req.body;

        if (!item_id || !claimant_id || !proof_description || !proof_description.trim()) {
            return res.status(400).json({ error: 'item_id, claimant_id, and proof_description are required' });
        }

        const result = await pool.query(
            `INSERT INTO claims (item_id, claimant_id, proof_description)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [item_id, claimant_id, proof_description.trim()]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        next(err);
    }
};

// PUT /api/claims/:id — Approve or reject a claim (auto-updates item status if approved)
const updateClaimStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['pending', 'approved', 'rejected'].includes(status)) {
            return res.status(400).json({ error: "status must be 'pending', 'approved', or 'rejected'" });
        }

        const result = await pool.query(
            `UPDATE claims
             SET status = $1
             WHERE id = $2
             RETURNING *`,
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Claim not found' });
        }

        const updatedClaim = result.rows[0];

        // If approved, automatically mark the parent item as 'claimed'
        if (status === 'approved') {
            await pool.query(
                `UPDATE items SET status = 'claimed' WHERE id = $1`,
                [updatedClaim.item_id]
            );
        }

        res.status(200).json(updatedClaim);
    } catch (err) {
        next(err);
    }
};

// DELETE /api/claims/:id — Withdraw/delete a claim
const deleteClaim = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM claims WHERE id = $1 RETURNING id',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Claim not found' });
        }

        res.status(200).json({
            message: 'Claim deleted successfully',
            deleted: result.rows[0],
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getAllClaims,
    getClaimById,
    createClaim,
    updateClaimStatus,
    deleteClaim,
};