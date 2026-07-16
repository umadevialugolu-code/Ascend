const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:           { type: String, required: [true, 'Name is required'], trim: true },
  email:          { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
  password:       { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
  avatar:         { type: String, default: '🚀' },
  bio:            { type: String, default: '' },
  xp:             { type: Number, default: 0 },
  coins:          { type: Number, default: 100 },
  level:          { type: Number, default: 1 },
  streak:         { type: Number, default: 0 },
  lastStudyDate:  { type: Date },
  totalSessions:  { type: Number, default: 0 },
  totalStudyMins: { type: Number, default: 0 },
  badges:         [{ type: String }],
  theme:          { type: String, default: 'dark' },
  dailyLoginDate: { type: Date },
  dailyLoginCoins:{ type: Number, default: 0 },
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
