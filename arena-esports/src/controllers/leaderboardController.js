const { readDb } = require('../db/store');

async function getLeaderboard(req, res, next) {
  try {
    const db = readDb();
    const players = db.users
      .filter((u) => u.role !== 'admin')
      .sort((a, b) => {
        const pDiff = (b.stats?.points || 0) - (a.stats?.points || 0);
        if (pDiff !== 0) return pDiff;
        return (b.stats?.wins || 0) - (a.stats?.wins || 0);
      })
      .slice(0, 100);

    const leaderboard = players.map((player, index) => {
      const matches = player.stats?.matches || 0;
      const wins = player.stats?.wins || 0;
      const losses = player.stats?.losses || 0;
      const points = player.stats?.points || 0;
      const winPercentage = matches > 0 ? Math.round((wins / matches) * 100) : 0;

      return {
        rank: index + 1,
        id: player._id,
        username: player.username,
        matches,
        wins,
        losses,
        points,
        winPercentage
      };
    });

    res.json({ success: true, leaderboard });
  } catch (err) {
    next(err);
  }
}

module.exports = { getLeaderboard };
