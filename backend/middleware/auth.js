const crypto = require('crypto');
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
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
const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');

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

// POST /api/auth/forgot-password  { email }
// Always answers the same way, so nobody can find out which emails are registered
router.post('/forgot-password', async (req, res) => {
  const reply = { message: 'If that email is registered, a reset link has been sent.' };
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!isEmail(email)) return res.status(400).json({ message: 'Please enter a valid email.' });

    const user = await User.findOne({ email });
    if (user) {
      const raw = crypto.randomBytes(32).toString('hex');
      await User.updateOne(
        { _id: user._id },
        { resetPasswordToken: sha256(raw), resetPasswordExpires: Date.now() + 30 * 60 * 1000 }
      );

      const base = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
      const link = `${base}/reset-password/${raw}`;

      const sent = await sendEmail({
        to: user.email,
        subject: 'Reset your ShopNest password',
        html: `<p>Hi ${user.name},</p>
               <p>Click the button below to choose a new password. This link works for 30 minutes.</p>
               <p><a href="${link}" style="background:#ff6a00;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Reset password</a></p>
               <p>If you did not ask for this, you can ignore this email.</p>`,
      });

      // Local testing only: no email service configured, so show the link in the terminal
      if (!sent && process.env.NODE_ENV !== 'production') console.log('Reset link:', link);
    }
    res.json(reply);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/reset-password/:token  { password }
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { password } = req.body;
    if (typeof password !== 'string' || password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    if (typeof req.params.token !== 'string')
      return res.status(400).json({ message: 'Invalid or expired link.' });

    const user = await User.findOne({
      resetPasswordToken: sha256(req.params.token),
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user) return res.status(400).json({ message: 'This link is invalid or has expired.' });

    user.password = password; // hashed by the pre-save hook
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password updated. You can log in now.' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) =>
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
  })
);

module.exports = router;