const { readDb, writeDb, generateId } = require('../db/store');

async function getTournaments(req, res, next) {
  try {
    const { search, game, status } = req.query;
    const db = readDb();

    let list = [...db.tournaments];
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.game.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );
    }

    if (game && game !== 'all') {
      list = list.filter((t) => t.game.toLowerCase() === game.trim().toLowerCase());
    }

    if (status && status !== 'all') {
      list = list.filter((t) => t.status === status);
    }

    list.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

    const registeredIds = new Set(
      req.user
        ? db.registrations
            .filter((r) => r.user === req.user._id && r.status === 'confirmed')
            .map((r) => r.tournament)
        : []
    );

    const data = list.map((t) => ({
      ...t,
      isRegistered: registeredIds.has(t._id)
    }));

    const totalPlayers = db.users.filter((u) => u.role !== 'admin').length;

    res.json({
      success: true,
      count: data.length,
      stats: {
        totalTournaments: db.tournaments.length,
        totalPlayers
      },
      tournaments: data
    });
  } catch (err) {
    next(err);
  }
}

async function getTournamentById(req, res, next) {
  try {
    const db = readDb();
    const tournament = db.tournaments.find((t) => t._id === req.params.id);
    if (!tournament) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }

    const userMap = new Map(db.users.map((u) => [u._id, u]));
    const regs = db.registrations.filter((r) => r.tournament === tournament._id && r.status === 'confirmed');
    const isRegistered = req.user ? regs.some((r) => r.user === req.user._id) : false;

    const participants = regs
      .map((r) => {
        const u = userMap.get(r.user);
        if (!u) return null;
        return {
          id: u._id,
          username: u.username,
          points: u.stats?.points || 0,
          registeredAt: r.createdAt
        };
      })
      .filter(Boolean);

    res.json({
      success: true,
      tournament: { ...tournament, isRegistered },
      participants
    });
  } catch (err) {
    next(err);
  }
}

async function createTournament(req, res, next) {
  try {
    const db = readDb();
    const {
      name,
      game,
      bannerUrl,
      description,
      entryInfo,
      prizePool,
      startDate,
      maxPlayers,
      status
    } = req.body;

    const tournament = {
      _id: generateId(),
      name,
      game,
      bannerUrl:
        bannerUrl ||
        'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
      description,
      entryInfo: entryInfo || 'Free Entry',
      prizePool,
      startDate,
      maxPlayers: Number(maxPlayers),
      currentPlayers: 0,
      status: status || 'Upcoming',
      createdBy: req.user._id,
      createdAt: new Date().toISOString()
    };

    db.tournaments.push(tournament);
    writeDb(db);

    res.status(201).json({
      success: true,
      message: 'Tournament created successfully',
      tournament
    });
  } catch (err) {
    next(err);
  }
}

async function updateTournament(req, res, next) {
  try {
    const db = readDb();
    const idx = db.tournaments.findIndex((t) => t._id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }

    const allowed = [
      'name',
      'game',
      'bannerUrl',
      'description',
      'entryInfo',
      'prizePool',
      'startDate',
      'maxPlayers',
      'status'
    ];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        db.tournaments[idx][key] = key === 'maxPlayers' ? Number(req.body[key]) : req.body[key];
      }
    }

    writeDb(db);
    res.json({
      success: true,
      message: 'Tournament updated successfully',
      tournament: db.tournaments[idx]
    });
  } catch (err) {
    next(err);
  }
}

async function deleteTournament(req, res, next) {
  try {
    const db = readDb();
    const idx = db.tournaments.findIndex((t) => t._id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }

    const [removed] = db.tournaments.splice(idx, 1);
    db.registrations = db.registrations.filter((r) => r.tournament !== removed._id);
    db.matches = db.matches.filter((m) => m.tournament !== removed._id);
    writeDb(db);

    res.json({ success: true, message: 'Tournament deleted successfully' });
  } catch (err) {
    next(err);
  }
}

async function joinTournament(req, res, next) {
  try {
    const db = readDb();
    const tournament = db.tournaments.find((t) => t._id === req.params.id);
    if (!tournament) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }

    if (tournament.status === 'Completed') {
      return res.status(400).json({ success: false, message: 'Cannot join a completed tournament' });
    }

    const existing = db.registrations.find(
      (r) => r.tournament === tournament._id && r.user === req.user._id && r.status === 'confirmed'
    );
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You are already registered for this tournament'
      });
    }

    if (tournament.currentPlayers >= tournament.maxPlayers) {
      return res.status(400).json({ success: false, message: 'This tournament is already full' });
    }

    db.registrations.push({
      _id: generateId(),
      tournament: tournament._id,
      user: req.user._id,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    });
    tournament.currentPlayers += 1;
    writeDb(db);

    res.status(201).json({
      success: true,
      message: `Successfully joined ${tournament.name}!`,
      tournament
    });
  } catch (err) {
    next(err);
  }
}

async function leaveTournament(req, res, next) {
  try {
    const db = readDb();
    const tournament = db.tournaments.find((t) => t._id === req.params.id);
    if (!tournament) {
      return res.status(404).json({ success: false, message: 'Tournament not found' });
    }

    if (tournament.status === 'Completed') {
      return res.status(400).json({ success: false, message: 'Cannot leave a completed tournament' });
    }

    const idx = db.registrations.findIndex(
      (r) => r.tournament === tournament._id && r.user === req.user._id
    );
    if (idx === -1) {
      return res.status(404).json({
        success: false,
        message: 'You are not registered for this tournament'
      });
    }

    db.registrations.splice(idx, 1);
    tournament.currentPlayers = Math.max(0, tournament.currentPlayers - 1);
    writeDb(db);

    res.json({ success: true, message: `You have withdrawn from ${tournament.name}` });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTournaments,
  getTournamentById,
  createTournament,
  updateTournament,
  deleteTournament,
  joinTournament,
  leaveTournament
};
