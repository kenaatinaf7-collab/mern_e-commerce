const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Flat shape the frontend expects: { _id, name, email, role, token }
const userPayload = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  token: signToken(u._id),
});

const isEmail = (v) => typeof v === 'string' && /^\S+@\S+\.\S+$/.test(v);

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, password } = req.body;
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    if (typeof name !== 'string' || name.trim().length < 2)
      return res.status(400).json({ message: 'Please enter your name.' });
    if (!isEmail(email))
      return res.status(400).json({ message: 'Please enter a valid email.' });
    if (typeof password !== 'string' || password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });

    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email already registered' });

    // The email in ADMIN_EMAIL becomes admin; everyone else is a normal user
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const role = adminEmail && email === adminEmail ? 'admin' : 'user';

    const user = await User.create({ name: name.trim(), email, password, role });
    res.status(201).json(userPayload(user));
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Reject objects like { "$ne": "" } (NoSQL injection)
    if (typeof email !== 'string' || typeof password !== 'string')
      return res.status(400).json({ message: 'Invalid email or password' });

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });

    res.json(userPayload(user));
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/auth/me  (used by AdminRoute to confirm the real role)
router.get('/me', protect, (req, res) =>
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
  })
);

module.exports = router;