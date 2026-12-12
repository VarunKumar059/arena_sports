require('dotenv').config();
const bcrypt = require('bcryptjs');
const { writeDb, generateId } = require('../src/db/store');

async function seed() {
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('AdminPassword123!', salt);
  const playerPassword = await bcrypt.hash('PlayerPassword123!', salt);

  const admin = {
    _id: generateId(),
    username: 'ArenaAdmin',
    email: 'admin@arenaesports.gg',
    password: adminPassword,
    role: 'admin',
    stats: { matches: 0, wins: 0, losses: 0, points: 0 },
    createdAt: new Date().toISOString()
  };

  const players = [
    {
      _id: generateId(),
      username: 'lord_VK_team',
      email: 'lordvk@arenaesports.gg',
      password: playerPassword,
      role: 'player',
      stats: { matches: 14, wins: 11, losses: 3, points: 290 },
      createdAt: new Date().toISOString()
    },
    {
      _id: generateId(),
      username: 'babu_king',
      email: 'babuking@arenaesports.gg',
      password: playerPassword,
      role: 'player',
      stats: { matches: 12, wins: 9, losses: 3, points: 240 },
      createdAt: new Date().toISOString()
    },
    {
      _id: generateId(),
      username: 'mrattitude',
      email: 'mrattitude@arenaesports.gg',
      password: playerPassword,
      role: 'player',
      stats: { matches: 10, wins: 6, losses: 4, points: 170 },
      createdAt: new Date().toISOString()
    },
    {
      _id: generateId(),
      username: 'mohan',
      email: 'mohan@arenaesports.gg',
      password: playerPassword,
      role: 'player',
      stats: { matches: 8, wins: 4, losses: 4, points: 120 },
      createdAt: new Date().toISOString()
    },
    {
      _id: generateId(),
      username: 'AkshayTeam',
      email: 'akshayteam@arenaesports.gg',
      password: playerPassword,
      role: 'player',
      stats: { matches: 6, wins: 5, losses: 1, points: 165 },
      createdAt: new Date().toISOString()
    }
  ];

  for (let i = 6; i <= 30; i += 1) {
    const wins = (i * 3) % 10;
    const losses = (i * 2) % 6;
    const matches = wins + losses;
    const points = wins * 25 + losses * 5;
    players.push({
      _id: generateId(),
      username: `ArenaPlayer${i}`,
      email: `player${i}@arenaesports.gg`,
      password: playerPassword,
      role: 'player',
      stats: { matches, wins, losses, points },
      createdAt: new Date().toISOString()
    });
  }

  const now = new Date();
  const inTwoDays = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString();
  const inFiveDays = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString();
  const inTenDays = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString();
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString();

  const tournaments = [
    {
      _id: generateId(),
      name: 'Neon Strike Championship',
      game: 'Valorant',
      bannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
      description: 'Compete in a high-stakes 5v5 tactical shooter bracket.',
      entryInfo: 'Free Entry • Verified Account',
      prizePool: '$5,000',
      startDate: inTwoDays,
      maxPlayers: 32,
      currentPlayers: 3,
      status: 'Upcoming',
      createdBy: admin._id,
      createdAt: now.toISOString()
    },
    {
      _id: generateId(),
      name: 'Arena Apex Clash',
      game: 'Counter-Strike 2',
      bannerUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80',
      description: 'Fast-paced CS2 community showdown with instant leaderboard points.',
      entryInfo: 'Free Entry',
      prizePool: '$2,500',
      startDate: now.toISOString(),
      maxPlayers: 16,
      currentPlayers: 2,
      status: 'Live',
      createdBy: admin._id,
      createdAt: now.toISOString()
    },
    {
      _id: generateId(),
      name: 'Cyber League Cup',
      game: 'League of Legends',
      bannerUrl: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=1200&q=80',
      description: 'Summoner Rift weekend cup open to amateur and semi-pro squads.',
      entryInfo: 'Free Entry',
      prizePool: '$3,000',
      startDate: inFiveDays,
      maxPlayers: 64,
      currentPlayers: 1,
      status: 'Upcoming',
      createdBy: admin._id,
      createdAt: now.toISOString()
    },
    {
      _id: generateId(),
      name: 'Rocket Boost Showdown',
      game: 'Rocket League',
      bannerUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=80',
      description: 'High-flying 3v3 car soccer action.',
      entryInfo: 'Free Entry',
      prizePool: '$1,500',
      startDate: inTenDays,
      maxPlayers: 24,
      currentPlayers: 0,
      status: 'Upcoming',
      createdBy: admin._id,
      createdAt: now.toISOString()
    },
    {
      _id: generateId(),
      name: 'Winter Invitational Finals',
      game: 'Valorant',
      bannerUrl: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=1200&q=80',
      description: 'Completed invitational event showcasing top Arena Esports contenders.',
      entryInfo: 'Invite / Open Qualifier',
      prizePool: '$4,000',
      startDate: twoDaysAgo,
      maxPlayers: 16,
      currentPlayers: 4,
      status: 'Completed',
      createdBy: admin._id,
      createdAt: now.toISOString()
    },
    {
      _id: generateId(),
      name: 'Midnight Frag Series',
      game: 'Counter-Strike 2',
      bannerUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80',
      description: 'Late-night CS2 elimination bracket for rising squads.',
      entryInfo: 'Free Entry',
      prizePool: '$1,200',
      startDate: inTwoDays,
      maxPlayers: 32,
      currentPlayers: 0,
      status: 'Upcoming',
      createdBy: admin._id,
      createdAt: now.toISOString()
    },
    {
      _id: generateId(),
      name: 'Emerald Rift Open',
      game: 'League of Legends',
      bannerUrl: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=1200&q=80',
      description: 'Open 5v5 Summoner Rift bracket with seasonal ranking points.',
      entryInfo: 'Free Entry',
      prizePool: '$2,000',
      startDate: inFiveDays,
      maxPlayers: 32,
      currentPlayers: 0,
      status: 'Upcoming',
      createdBy: admin._id,
      createdAt: now.toISOString()
    },
    {
      _id: generateId(),
      name: 'Turbo Boost Masters',
      game: 'Rocket League',
      bannerUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=80',
      description: '3v3 Rocket League masters cup with live bracket updates.',
      entryInfo: 'Free Entry',
      prizePool: '$1,800',
      startDate: now.toISOString(),
      maxPlayers: 16,
      currentPlayers: 0,
      status: 'Live',
      createdBy: admin._id,
      createdAt: now.toISOString()
    },
    {
      _id: generateId(),
      name: 'Valorant Vanguard Cup',
      game: 'Valorant',
      bannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
      description: 'Tactical shooter cup for verified Arena Esports teams.',
      entryInfo: 'Free Entry',
      prizePool: '$3,500',
      startDate: inTenDays,
      maxPlayers: 64,
      currentPlayers: 0,
      status: 'Upcoming',
      createdBy: admin._id,
      createdAt: now.toISOString()
    },
    {
      _id: generateId(),
      name: 'Proving Grounds Classic',
      game: 'Counter-Strike 2',
      bannerUrl: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=1200&q=80',
      description: 'Completed community classic featuring top regional contenders.',
      entryInfo: 'Free Entry',
      prizePool: '$2,200',
      startDate: twoDaysAgo,
      maxPlayers: 16,
      currentPlayers: 0,
      status: 'Completed',
      createdBy: admin._id,
      createdAt: now.toISOString()
    }
  ];

  const registrations = [
    { _id: generateId(), tournament: tournaments[0]._id, user: players[0]._id, status: 'confirmed', createdAt: now.toISOString() },
    { _id: generateId(), tournament: tournaments[0]._id, user: players[1]._id, status: 'confirmed', createdAt: now.toISOString() },
    { _id: generateId(), tournament: tournaments[0]._id, user: players[2]._id, status: 'confirmed', createdAt: now.toISOString() },
    { _id: generateId(), tournament: tournaments[1]._id, user: players[0]._id, status: 'confirmed', createdAt: now.toISOString() },
    { _id: generateId(), tournament: tournaments[1]._id, user: players[3]._id, status: 'confirmed', createdAt: now.toISOString() },
    { _id: generateId(), tournament: tournaments[2]._id, user: players[1]._id, status: 'confirmed', createdAt: now.toISOString() },
    { _id: generateId(), tournament: tournaments[4]._id, user: players[0]._id, status: 'confirmed', createdAt: now.toISOString() },
    { _id: generateId(), tournament: tournaments[4]._id, user: players[1]._id, status: 'confirmed', createdAt: now.toISOString() },
    { _id: generateId(), tournament: tournaments[4]._id, user: players[2]._id, status: 'confirmed', createdAt: now.toISOString() },
    { _id: generateId(), tournament: tournaments[4]._id, user: players[3]._id, status: 'confirmed', createdAt: now.toISOString() }
  ];

  const matches = [
    {
      _id: generateId(),
      tournament: tournaments[4]._id,
      player1: players[0]._id,
      player2: players[1]._id,
      winner: players[0]._id,
      score: '2 - 1',
      round: 'Grand Final',
      playedAt: now.toISOString()
    },
    {
      _id: generateId(),
      tournament: tournaments[4]._id,
      player1: players[2]._id,
      player2: players[3]._id,
      winner: players[2]._id,
      score: '2 - 0',
      round: 'Semifinal',
      playedAt: now.toISOString()
    }
  ];

  writeDb({
    users: [admin, ...players],
    tournaments,
    registrations,
    matches
  });

  console.log('Seed completed successfully! (10 tournaments, 30 players)');
  console.log('Admin login:  admin@arenaesports.gg / AdminPassword123!');
  console.log('Player login: akshayteam@arenaesports.gg / PlayerPassword123!');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
