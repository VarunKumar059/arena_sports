# ARENA ESPORTS — Gaming & Tournament Platform

A full-stack esports and gaming tournament management platform built with **HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, MongoDB (Mongoose), JWT, and bcrypt**.

## Features
- **Dark Gaming UI**: Black & dark charcoal theme with neon green accents, responsive navigation, and mobile-friendly layout.
- **Authentication & RBAC**: Secure registration/login with `bcryptjs` password hashing, JWT authentication, and `player` / `admin` roles.
- **Tournament System**: Search, filter by game and status (`Upcoming`, `Live`, `Completed`), view details, join/leave tournaments, duplicate registration prevention, and capacity enforcement.
- **Player Dashboard**: Profile info, player statistics, joined tournaments, and match history.
- **Admin Dashboard**: Create, edit, and delete tournaments; manage user roles; record match results; view platform statistics.
- **Global Leaderboard**: Ranked by points, wins, matches, and win percentage.

## Project Structure
```text
arena-esports/
├── config/
│   └── db.js
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── scripts/
│   └── seed.js
├── src/
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── leaderboardController.js
│   │   ├── matchController.js
│   │   └── tournamentController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── validate.js
│   ├── models/
│   │   ├── MatchResult.js
│   │   ├── Registration.js
│   │   ├── Tournament.js
│   │   └── User.js
│   └── routes/
│       ├── adminRoutes.js
│       ├── authRoutes.js
│       ├── leaderboardRoutes.js
│       ├── matchRoutes.js
│       └── tournamentRoutes.js
├── .env.example
├── package.json
├── README.md
└── server.js
```

## 1. Installation & Setup

1. **Navigate to the project directory**:
   ```bash
   cd arena-esports
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure environment variables**:
   Copy `.env.example` to `.env` and update the values:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/arena-esports
   JWT_SECRET=your_long_random_secret_here
   JWT_EXPIRES_IN=7d
   NODE_ENV=development
   ```

## 2. Configuring MongoDB
- **Local MongoDB**: Ensure MongoDB Community Server is running locally on port `27017`. The default `MONGODB_URI=mongodb://127.0.0.1:27017/arena-esports` will automatically create the `arena-esports` database.
- **MongoDB Atlas**: Create a free cluster, copy your connection string, and set `MONGODB_URI` in `.env`.

## 3. Creating the First Admin Account & Seeding Sample Data
Run the seed script to populate an admin account, 4 sample players, 5 sample tournaments, registrations, and match results:
```bash
npm run seed
```
Default seeded credentials:
- **Admin**: `admin@arenaesports.gg` / `AdminPassword123!`
- **Player**: `viper@arenaesports.gg` / `PlayerPassword123!`

*(Alternatively, register a user in the UI and promote them in MongoDB: `db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })`.)*

## 4. Running the Application
- **Production**: `npm start`
- **Development (with auto-reload)**: `npm run dev`

Open your browser at `http://localhost:5000`.

## 5. Testing Major Features
1. **Homepage**: Verify hero section, live tournament/player counts, and featured tournaments.
2. **Registration & Login**: Register a new player account, log out, and log back in.
3. **Tournaments**: Search by name, filter by game/status, open **Details**, and **Join** an upcoming tournament. Try joining again to verify duplicate protection.
4. **Player Dashboard**: Open **Dashboard** to view your profile, stats, joined tournaments, and match history.
5. **Admin Dashboard**: Log in as `admin@arenaesports.gg`, open **Admin**, create/edit/delete a tournament, and record a match result.
6. **Leaderboard**: Open **Leaderboard** to verify rankings update after recording a match result.
