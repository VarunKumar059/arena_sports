const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [24, 'Username cannot exceed 24 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false
    },
    role: {
      type: String,
      enum: ['player', 'admin'],
      default: 'player'
    },
    stats: {
      matches: { type: Number, default: 0, min: 0 },
      wins: { type: Number, default: 0, min: 0 },
      losses: { type: Number, default: 0, min: 0 },
      points: { type: Number, default: 0, min: 0 }
    }
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toPublicJSON = function toPublicJSON() {
  const matches = this.stats?.matches || 0;
  const wins = this.stats?.wins || 0;
  const losses = this.stats?.losses || 0;
  const points = this.stats?.points || 0;
  const winPercentage = matches > 0 ? Math.round((wins / matches) * 100) : 0;

  return {
    id: this._id,
    username: this.username,
    email: this.email,
    role: this.role,
    stats: {
      matches,
      wins,
      losses,
      points,
      winPercentage
    },
    createdAt: this.createdAt
  };
};

module.exports = mongoose.model('User', userSchema);
