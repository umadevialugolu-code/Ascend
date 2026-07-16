const mongoose = require('mongoose');

const flashcardSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  question: { type: String, required: [true, 'Question is required'], trim: true },
  answer:   { type: String, required: [true, 'Answer is required'], trim: true },
  subject:  { type: String, enum: ['React','JavaScript','HTML','CSS','Node.js','MongoDB','Python','Java','Other'], default: 'Other' },
  mastered: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Flashcard', flashcardSchema);
