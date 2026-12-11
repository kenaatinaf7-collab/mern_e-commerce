const express = require('express');
const mongoose = require('mongoose');
const Review = require('../models/Review');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

const router = express.Router();

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

// GET /api/reviews/:productId  (public)
router.get('/:productId', async (req, res) => {
  try {
    if (!validId(req.params.productId)) return res.json({ reviews: [], average: 0, count: 0 });

    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    const count = reviews.length;
    const average = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;

    // Mark reviewers who really bought the product
    const buyers = await Order.find({
      user: { $in: reviews.map((r) => r.user?._id).filter(Boolean) },
      'orderItems.product': req.params.productId,
    }).distinct('user');
    const buyerSet = new Set(buyers.map(String));

    res.json({
      count,
      average: Math.round(average * 10) / 10,
      reviews: reviews.map((r) => ({
        _id: r._id,
        userId: r.user?._id,
        name: r.user?.name || 'Deleted user',
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        verified: r.user ? buyerSet.has(String(r.user._id)) : false,
      })),
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/reviews/:productId  (logged in): create or update your review
router.post('/:productId', protect, async (req, res) => {
  try {
    if (!validId(req.params.productId)) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const rating = Number(req.body.rating);
    const comment = typeof req.body.comment === 'string' ? req.body.comment.trim() : '';

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be from 1 to 5.' });
    }
    if (comment.length > 1000) {
      return res.status(400).json({ message: 'Comment is too long (max 1000 characters).' });
    }

    const review = await Review.findOneAndUpdate(
      { product: req.params.productId, user: req.user._id },
      { rating, comment },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.status(201).json(review);
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ message: 'Could not save your review.' });
  }
});

// DELETE /api/reviews/:id  (your own review, or any review if you are admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: 'Review not found' });
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    const isOwner = String(review.user) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    await review.deleteOne();
    res.json({ message: 'Review removed' });
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ message: 'Could not delete review.' });
  }
});

module.exports = router;