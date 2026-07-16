const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

const userResponse = (user, token) => ({
  success: true,
  token,
  user: {
    id: user._id, name: user.name, email: user.email,
    avatar: user.avatar, bio: user.bio,
    xp: user.xp, coins: user.coins, level: user.level,
    streak: user.streak, badges: user.badges, theme: user.theme,
    totalSessions: user.totalSessions, totalStudyMins: user.totalStudyMins,
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'All fields required' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });
    const user = await User.create({ name, email, password, streak: 1, lastStudyDate: new Date() });
    res.status(201).json({ ...userResponse(user, generateToken(user._id)), message: 'Account created successfully!' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    // Streak update
    const today = new Date().toDateString();
    const last = user.lastStudyDate ? new Date(user.lastStudyDate).toDateString() : null;
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (last === yesterday) { user.streak += 1; }
    else if (last !== today) { user.streak = 1; }
    user.lastStudyDate = new Date();
    // Daily login coins
    let dailyBonus = 0;
    const lastLogin = user.dailyLoginDate ? new Date(user.dailyLoginDate).toDateString() : null;
    if (lastLogin !== today) { user.coins += 10; dailyBonus = 10; user.dailyLoginDate = new Date(); }
    await user.save();
    res.json({ ...userResponse(user, generateToken(user._id)), message: 'Login successful!', dailyBonus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user });
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, bio, avatar, theme } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, bio, avatar, theme }, { new: true, runValidators: true });
    res.json({ success: true, message: 'Profile updated!', user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// PUT /api/auth/xp — add XP and coins
router.put('/xp', protect, async (req, res) => {
  try {
    const { xp = 0, coins = 0, sessions = 0, studyMins = 0 } = req.body;
    const user = await User.findById(req.user._id);
    user.xp            += xp;
    user.coins         += coins;
    user.totalSessions += sessions;
    user.totalStudyMins+= studyMins;
    user.level = Math.floor(user.xp / 100) + 1;
    // Badge checks
    if (user.xp >= 100  && !user.badges.includes('xp_100'))   { user.badges.push('xp_100'); }
    if (user.xp >= 500  && !user.badges.includes('xp_500'))   { user.badges.push('xp_500'); }
    if (user.xp >= 2000 && !user.badges.includes('xp_2000'))  { user.badges.push('xp_2000'); }
    if (user.streak >= 3 && !user.badges.includes('streak_3')){ user.badges.push('streak_3'); }
    if (user.streak >= 7 && !user.badges.includes('streak_7')){ user.badges.push('streak_7'); }
    await user.save();
    res.json({ success: true, user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// GET /api/auth/leaderboard
router.get('/leaderboard', protect, async (req, res) => {
  try {
    const users = await User.find().sort({ xp: -1 }).limit(10).select('name avatar xp level streak');
    const myRank = await User.countDocuments({ xp: { $gt: req.user.xp } }) + 1;
    res.json({ success: true, data: users, myRank });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
