const express = require('express');
const router = express.Router();
const QuizResult = require('../models/Quiz');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

router.post('/result', protect, async (req, res) => {
  try {
    const { category, score, total, timeTaken } = req.body;
    const xpEarned    = score * 20;
    const coinsEarned = score * 5;
    const isPerfect   = score === total;
    const result = await QuizResult.create({ user: req.user._id, category, score, total, xpEarned, coinsEarned, timeTaken, isPerfect });
    const user = await User.findById(req.user._id);
    user.xp     += xpEarned;
    user.coins  += coinsEarned;
    user.level   = Math.floor(user.xp / 100) + 1;
    if (!user.badges.includes('first_quiz')) user.badges.push('first_quiz');
    if (isPerfect && !user.badges.includes('perfect_quiz')) user.badges.push('perfect_quiz');
    await user.save();
    res.status(201).json({ success: true, data: result, xpEarned, coinsEarned, user });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
});

router.get('/history', protect, async (req, res) => {
  try {
    const results = await QuizResult.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
    res.json({ success: true, data: results });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
