const express = require('express');
const mongoose = require('mongoose');
const Coupon = require('../models/Coupon');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// POST /api/coupons/validate  { code }  (logged in)
router.post('/validate', protect, async (req, res) => {
  const coupon = await Coupon.findValid(req.body.code);
  if (!coupon) return res.status(400).json({ message: 'This coupon is not valid.' });
  res.json({ code: coupon.code, percent: coupon.percent });
});

// GET /api/coupons  (admin)
router.get('/', protect, adminOnly, async (req, res) => {
  res.json(await Coupon.find().sort({ createdAt: -1 }));
});

// POST /api/coupons  (admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const code = typeof req.body.code === 'string' ? req.body.code.trim().toUpperCase() : '';
    const percent = Number(req.body.percent);
    const usageLimit = Number(req.body.usageLimit) || 0;

    if (!/^[A-Z0-9]{3,20}$/.test(code)) {
      return res.status(400).json({ message: 'Code must be 3-20 letters or numbers.' });
    }
    if (!Number.isInteger(percent) || percent < 1 || percent > 90) {
      return res.status(400).json({ message: 'Percent must be a whole number from 1 to 90.' });
    }
    if (await Coupon.findOne({ code })) {
      return res.status(400).json({ message: 'This code already exists.' });
    }

    const coupon = await Coupon.create({
      code,
      percent,
      usageLimit: usageLimit > 0 ? Math.floor(usageLimit) : 0,
      expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : undefined,
    });
    res.status(201).json(coupon);
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ message: 'Could not create the coupon.' });
  }
});

// PUT /api/coupons/:id/toggle  (admin): turn a coupon on or off
router.put('/:id/toggle', protect, adminOnly, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(404).json({ message: 'Not found' });
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
  coupon.active = !coupon.active;
  await coupon.save();
  res.json(coupon);
});

// DELETE /api/coupons/:id  (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(404).json({ message: 'Not found' });
  await Coupon.findByIdAndDelete(req.params.id);
  res.json({ message: 'Coupon removed' });
});

module.exports = router;