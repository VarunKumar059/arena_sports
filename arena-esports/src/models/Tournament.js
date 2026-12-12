const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tournament name is required'],
      trim: true,
      maxlength: [100, 'Tournament name cannot exceed 100 characters']
    },
    game: {
      type: String,
      required: [true, 'Game name is required'],
      trim: true,
      maxlength: [60, 'Game name cannot exceed 60 characters']
    },
    bannerUrl: {
      type: String,
      trim: true,
      default:
        'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80'
    },
    description: {
      type: String,
      required: [true, 'Tournament description is required'],
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters']
    },
    entryInfo: {
      type: String,
      trim: true,
      default: 'Free Entry'
    },
    prizePool: {
      type: String,
      required: [true, 'Prize pool is required'],
      trim: true
    },
    startDate: {
      type: Date,
      required: [true, 'Start date and time are required']
    },
    maxPlayers: {
      type: Number,
      required: [true, 'Maximum player limit is required'],
      min: [2, 'Minimum 2 players required'],
      max: [1024, 'Maximum 1024 players allowed']
    },
    currentPlayers: {
      type: Number,
      default: 0,
      min: 0
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Live', 'Completed'],
      default: 'Upcoming'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Tournament', tournamentSchema);
