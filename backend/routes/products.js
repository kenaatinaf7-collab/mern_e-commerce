const express = require('express');
const Product = require('../models/Product');
const Review = require('../models/Review');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { search, category, brand, limit } = req.query;
    const filter = {};
    if (typeof search === 'string' && search) {
      filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    }
    if (typeof category === 'string' && category) filter.category = category;
    if (typeof brand === 'string' && brand) filter.brand = brand;

    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit) || 0);

    // Attach the average rating and review count to every product
    const stats = await Review.aggregate([
      { $match: { product: { $in: products.map((p) => p._id) } } },
      { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    const byProduct = new Map(stats.map((s) => [String(s._id), s]));

    res.json(
      products.map((p) => {
        const s = byProduct.get(String(p._id));
        return {
          ...p.toJSON(),
          rating: s ? Math.round(s.avg * 10) / 10 : 0,
          numReviews: s ? s.count : 0,
        };
      })
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch {
    res.status(404).json({ message: 'Product not found' });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    res.status(201).json(await Product.create(req.body));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;