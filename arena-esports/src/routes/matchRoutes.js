const express = require('express');
const { getMatchResults, recordMatchResult } = require('../controllers/matchController');
const { protect, authorize } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

router.get('/', getMatchResults);
router.post(
  '/',
  protect,
  authorize('admin'),
  requireFields(['tournamentId', 'player1Id', 'player2Id', 'winnerId', 'score']),
  recordMatchResult
);

module.exports = router;
