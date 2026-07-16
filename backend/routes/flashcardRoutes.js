const express = require('express');
const router = express.Router();
const Flashcard = require('../models/Flashcard');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const { subject } = req.query;
    let filter = { user: req.user._id };
    if (subject && subject !== 'All') filter.subject = subject;
    const cards = await Flashcard.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: cards.length, data: cards });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const card = await Flashcard.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, message: 'Flashcard created!', data: card });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const card = await Flashcard.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true });
    if (!card) return res.status(404).json({ success: false, message: 'Flashcard not found' });
    res.json({ success: true, data: card });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await Flashcard.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Flashcard deleted!' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
