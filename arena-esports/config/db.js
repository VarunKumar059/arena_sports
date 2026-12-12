const { ensureDb } = require('../src/db/store');

/**
 * Initialize local free JSON file database (arena-esports/data/db.json).
 */
async function connectDB() {
  ensureDb();
  console.log('Local JSON database connected (arena-esports/data/db.json)');
}

module.exports = connectDB;
