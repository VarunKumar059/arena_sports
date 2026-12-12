const jwt = require('jsonwebtoken');
const { readDb } = require('../db/store');

function extractToken(req) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const secret = process.env.JWT_SECRET || 'arena_esports_dev_secret';
    const decoded = jwt.verify(token, secret);
    const db = readDb();
    const user = db.users.find((u) => u._id === decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: 'User account no longer exists' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

async function optionalAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (token) {
      const secret = process.env.JWT_SECRET || 'arena_esports_dev_secret';
      const decoded = jwt.verify(token, secret);
      const db = readDb();
      const user = db.users.find((u) => u._id === decoded.id);
      if (user) req.user = user;
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action'
      });
    }
    next();
  };
}

module.exports = { protect, optionalAuth, authorize };
