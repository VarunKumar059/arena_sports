const mongoose = require('mongoose');

const matchResultSchema = new mongoose.Schema(
  {
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tournament',
      required: true
    },
    player1: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    player2: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    score: {
      type: String,
      required: [true, 'Match score is required'],
      trim: true
    },
    round: {
      type: String,
      trim: true,
      default: 'Main Stage'
    },
    playedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('MatchResult', matchResultSchema);
