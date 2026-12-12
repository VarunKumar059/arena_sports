const express = require('express');
const {
  getTournaments,
  getTournamentById,
  createTournament,
  updateTournament,
  deleteTournament,
  joinTournament,
  leaveTournament
} = require('../controllers/tournamentController');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const { requireFields, validateObjectId } = require('../middleware/validate');

const router = express.Router();

router.get('/', optionalAuth, getTournaments);
router.get('/:id', validateObjectId('id'), optionalAuth, getTournamentById);

router.post(
  '/',
  protect,
  authorize('admin'),
  requireFields(['name', 'game', 'description', 'prizePool', 'startDate', 'maxPlayers']),
  createTournament
);
router.put('/:id', validateObjectId('id'), protect, authorize('admin'), updateTournament);
router.delete('/:id', validateObjectId('id'), protect, authorize('admin'), deleteTournament);

router.post('/:id/join', validateObjectId('id'), protect, joinTournament);
router.delete('/:id/leave', validateObjectId('id'), protect, leaveTournament);

module.exports = router;
