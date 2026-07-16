const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:   { type: String, required: [true, 'Title is required'], trim: true },
  content: { type: String, required: [true, 'Content is required'] },
  subject: { type: String, enum: ['React','JavaScript','HTML','CSS','Node.js','MongoDB','Python','Java','Other'], default: 'Other' },
  pinned:  { type: Boolean, default: false },
  color:   { type: String, default: '#8b5cf6' },
  tags:    [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('Note', noteSchema);
