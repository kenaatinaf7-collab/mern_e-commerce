const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const sendOrderEmail = require('../utils/sendOrderEmail');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Prices come from the database, never from the client
    const orderItems = [];
    let totalPrice = 0;
    for (const item of items) {
      const qty = Number(item.qty);
      if (!Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ message: 'Invalid quantity' });
      }
      const p = await Product.findById(item.product);
      if (!p) return res.status(404).json({ message: 'Product not found' });
      if (p.countInStock < qty) {
        return res.status(400).json({ message: `Not enough stock for ${p.name}` });
      }
      orderItems.push({ product: p._id, name: p.name, qty, price: p.price, image: p.image });
      totalPrice += p.price * qty;
    }

    // Apply the coupon on the server (the discount is never taken from the client)
    let discount = 0;
    let appliedCoupon = null;
    if (req.body.couponCode) {
      appliedCoupon = await Coupon.findValid(req.body.couponCode);
      if (!appliedCoupon) {
        return res.status(400).json({ message: 'This coupon is not valid.' });
      }
      discount = Math.round(totalPrice * appliedCoupon.percent) / 100;
      totalPrice = Math.round((totalPrice - discount) * 100) / 100;
    }

    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod,
      totalPrice,
      discount,
      couponCode: appliedCoupon ? appliedCoupon.code : undefined,
    });

    if (appliedCoupon) {
      await Coupon.updateOne({ _id: appliedCoupon._id }, { $inc: { used: 1 } });
    }

    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, { $inc: { countInStock: -item.qty } });
    }

    // Email the admin. Not awaited: a mail problem must never break the order.
    sendOrderEmail(order, req.user).catch((e) =>
      console.error('Order email failed:', e.message)
    );

    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get('/mine', protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

router.get('/', protect, adminOnly, async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json(orders);
});

router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const allowed = ['pending', 'shipped', 'delivered', 'cancelled'];
    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Put the stock back when an order gets cancelled
    if (req.body.status === 'cancelled' && order.status !== 'cancelled') {
      for (const item of order.orderItems) {
        await Product.findByIdAndUpdate(item.product, { $inc: { countInStock: item.qty } });
      }
    }
    // Take it out again if a cancelled order is reopened
    if (order.status === 'cancelled' && req.body.status !== 'cancelled') {
      for (const item of order.orderItems) {
        await Product.findByIdAndUpdate(item.product, { $inc: { countInStock: -item.qty } });
      }
    }

    order.status = req.body.status;
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order removed' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;