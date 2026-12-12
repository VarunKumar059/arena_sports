const { readDb, writeDb, generateId } = require('../db/store');

async function getMatchResults(req, res, next) {
  try {
    const db = readDb();
    const userMap = new Map(db.users.map((u) => [u._id, u]));
    const tournamentMap = new Map(db.tournaments.map((t) => [t._id, t]));

    let matches = [...db.matches];
    if (req.query.tournamentId) {
      matches = matches.filter((m) => m.tournament === req.query.tournamentId);
    }

    const populated = matches
      .slice(-50)
      .reverse()
      .map((m) => ({
        ...m,
        tournament: tournamentMap.get(m.tournament) || { name: 'N/A', game: '' },
        player1: { username: userMap.get(m.player1)?.username || 'Unknown' },
        player2: { username: userMap.get(m.player2)?.username || 'Unknown' },
        winner: { username: userMap.get(m.winner)?.username || 'Unknown' }
      }));

    res.json({ success: true, matches: populated });
  } catch (err) {
    next(err);
  }
}

async function recordMatchResult(req, res, next) {
  try {
    const { tournamentId, player1Id, player2Id, winnerId, score, round } = req.body;
    if (player1Id === player2Id) {
      return res.status(400).json({
        success: false,
        message: 'Player 1 and Player 2 must be different players'
      });
    }
    if (winnerId !== player1Id && winnerId !== player2Id) {
      return res.status(400).json({
        success: false,
        message: 'Winner must be either Player 1 or Player 2'
      });
    }

    const db = readDb();
    const tournament = db.tournaments.find((t) => t._id === tournamentId);
    const player1 = db.users.find((u) => u._id === player1Id);
    const player2 = db.users.find((u) => u._id === player2Id);

    if (!tournament) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }
    if (!player1 || !player2) {
      return res.status(404).json({ success: false, message: 'One or both players not found' });
    }

    const match = {
      _id: generateId(),
      tournament: tournament._id,
      player1: player1._id,
      player2: player2._id,
      winner: winnerId,
      score: score.trim(),
      round: round ? round.trim() : 'Main Stage',
      playedAt: new Date().toISOString()
    };

    const winnerUser = winnerId === player1._id ? player1 : player2;
    const loserUser = winnerId === player1._id ? player2 : player1;

    winnerUser.stats.matches += 1;
    winnerUser.stats.wins += 1;
    winnerUser.stats.points += 25;

    loserUser.stats.matches += 1;
    loserUser.stats.losses += 1;
    loserUser.stats.points += 5;

    db.matches.push(match);
    writeDb(db);

    res.status(201).json({
      success: true,
      message: 'Match result recorded and leaderboard updated',
      match
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMatchResults, recordMatchResult };
