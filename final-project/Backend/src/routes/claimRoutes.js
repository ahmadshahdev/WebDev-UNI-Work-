const express = require('express');
const router = express.Router();
const {
    getAllClaims,
    getClaimById,
    createClaim,
    updateClaimStatus,
    deleteClaim,
} = require('../controllers/claimController');

router.get('/', getAllClaims);
router.get('/:id', getClaimById);
router.post('/', createClaim);
router.put('/:id', updateClaimStatus);
router.delete('/:id', deleteClaim);

module.exports = router;