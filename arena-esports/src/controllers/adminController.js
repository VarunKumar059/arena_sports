const { readDb, writeDb, toPublicUser } = require('../db/store');

async function getAdminOverview(req, res, next) {
  try {
    const db = readDb();
    const userMap = new Map(db.users.map((u) => [u._id, u]));
    const tournamentMap = new Map(db.tournaments.map((t) => [t._id, t]));

    const registrations = db.registrations
      .filter((r) => r.status === 'confirmed' && userMap.has(r.user) && tournamentMap.has(r.tournament))
      .slice(-100)
      .reverse()
      .map((r) => ({
        ...r,
        user: { username: userMap.get(r.user).username, email: userMap.get(r.user).email },
        tournament: {
          name: tournamentMap.get(r.tournament).name,
          game: tournamentMap.get(r.tournament).game,
          status: tournamentMap.get(r.tournament).status
        }
      }));

    res.json({
      success: true,
      stats: {
        totalUsers: db.users.length,
        totalTournaments: db.tournaments.length,
        totalRegistrations: db.registrations.filter((r) => r.status === 'confirmed').length,
        totalMatches: db.matches.length
      },
      users: db.users.map(toPublicUser),
      registrations
    });
  } catch (err) {
    next(err);
  }
}

async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body;
    if (!['player', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role specified' });
    }
    if (req.params.id === req.user._id) {
      return res.status(400).json({ success: false, message: 'You cannot change your own role' });
    }

    const db = readDb();
    const user = db.users.find((u) => u._id === req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.role = role;
    writeDb(db);

    res.json({
      success: true,
      message: `Updated ${user.username} role to ${role}`,
      user: toPublicUser(user)
    });
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    if (req.params.id === req.user._id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
    }

    const db = readDb();
    const idx = db.users.findIndex((u) => u._id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const [removed] = db.users.splice(idx, 1);
    db.registrations = db.registrations.filter((r) => r.user !== removed._id);
    writeDb(db);

    res.json({ success: true, message: `Deleted user ${removed.username}` });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAdminOverview, updateUserRole, deleteUser };
