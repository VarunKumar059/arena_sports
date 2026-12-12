const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const DEFAULT_DATA = {
  users: [],
  tournaments: [],
  registrations: [],
  matches: []
};

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DATA, null, 2), 'utf8');
  }
}

function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeDb(data) {
  ensureDb();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

function toPublicUser(user) {
  const matches = user.stats?.matches || 0;
  const wins = user.stats?.wins || 0;
  const losses = user.stats?.losses || 0;
  const points = user.stats?.points || 0;
  const winPercentage = matches > 0 ? Math.round((wins / matches) * 100) : 0;

  return {
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    stats: {
      matches,
      wins,
      losses,
      points,
      winPercentage
    },
    createdAt: user.createdAt
  };
}

module.exports = {
  ensureDb,
  readDb,
  writeDb,
  generateId,
  toPublicUser
};
