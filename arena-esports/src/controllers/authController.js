const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { readDb, writeDb, generateId, toPublicUser } = require('../db/store');

function signToken(userId) {
  const secret = process.env.JWT_SECRET || 'arena_esports_dev_secret';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: userId }, secret, { expiresIn });
}

async function register(req, res, next) {
  try {
    const { username, email, password } = req.body;
    const db = readDb();
    const cleanEmail = email.toLowerCase().trim();
    const cleanUsername = username.trim();

    const exists = db.users.find(
      (u) => u.email === cleanEmail || u.username.toLowerCase() === cleanUsername.toLowerCase()
    );
    if (exists) {
      return res.status(409).json({
        success: false,
        message: 'Username or email is already registered'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = {
      _id: generateId(),
      username: cleanUsername,
      email: cleanEmail,
      password: hashedPassword,
      role: 'player',
      stats: { matches: 0, wins: 0, losses: 0, points: 0 },
      createdAt: new Date().toISOString()
    };

    db.users.push(user);
    writeDb(db);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token: signToken(user._id),
      user: toPublicUser(user)
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const db = readDb();
    const user = db.users.find((u) => u.email === email.toLowerCase().trim());

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    res.json({
      success: true,
      message: 'Login successful',
      token: signToken(user._id),
      user: toPublicUser(user)
    });
  } catch (err) {
    next(err);
  }
}

async function getProfile(req, res, next) {
  try {
    const db = readDb();
    const userMap = new Map(db.users.map((u) => [u._id, u]));
    const tournamentMap = new Map(db.tournaments.map((t) => [t._id, t]));

    const joinedTournaments = db.registrations
      .filter((r) => r.user === req.user._id && r.status === 'confirmed' && tournamentMap.has(r.tournament))
      .map((r) => ({
        registrationId: r._id,
        registeredAt: r.createdAt,
        tournament: tournamentMap.get(r.tournament)
      }));

    const matches = db.matches
      .filter((m) => m.player1 === req.user._id || m.player2 === req.user._id)
      .slice(-20)
      .reverse()
      .map((m) => ({
        ...m,
        tournament: tournamentMap.get(m.tournament) || { name: 'N/A', game: '' },
        player1: { username: userMap.get(m.player1)?.username || 'Unknown' },
        player2: { username: userMap.get(m.player2)?.username || 'Unknown' },
        winner: { username: userMap.get(m.winner)?.username || 'Unknown' }
      }));

    res.json({
      success: true,
      user: toPublicUser(req.user),
      joinedTournaments,
      matches
    });
  } catch (err) {
    next(err);
  }
}

function logout(req, res) {
  res.json({ success: true, message: 'Logged out successfully' });
}

module.exports = { register, login, getProfile, logout };
