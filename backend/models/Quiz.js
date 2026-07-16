const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category:  { type: String, required: true },
  score:     { type: Number, required: true },
  total:     { type: Number, required: true },
  xpEarned:  { type: Number, default: 0 },
  coinsEarned:{ type: Number, default: 0 },
  timeTaken: { type: Number, default: 0 },
  isPerfect: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('QuizResult', quizResultSchema);
