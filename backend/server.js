require('dotenv').config();

// Fix for "querySrv ECONNREFUSED": use public DNS servers for the SRV lookup
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
app.use('/api/wishlist', require('./routes/wishlist'));
// Stop the server early if the secret is missing or too weak
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error('JWT_SECRET is missing or too short (use at least 16 characters).');
  process.exit(1);
}

const app = express();

// Needed on Render/Vercel so rate limiting sees the real client IP
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// CORS: only your frontend(s) may call the API.
// CLIENT_URL can hold several URLs separated by commas.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      // allow tools like REST Client (no origin) and listed frontends
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error('Not allowed by CORS'));
    },
  })
);

// Limit request body size
app.use(express.json({ limit: '1mb' }));

// Rate limits
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20, // 20 login/register attempts per 15 min per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts, please try again in 15 minutes.' },
});

app.use('/api', apiLimiter);

// MongoDB connection
const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/electronics-store';

mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 15000 })
  .then(() => console.log('MongoDB Connected Successfully!'))
  .catch((err) => console.log('DB Connection Error: ', err.message));

app.get('/', (req, res) => res.send('ShopNest API running'));

// Routes
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/reviews', require('./routes/reviews'));
// Unknown API route
app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));

// Central error handler (hides internal details)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.message === 'Not allowed by CORS' ? 403 : 500).json({
    message: err.message === 'Not allowed by CORS' ? err.message : 'Server error',
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
app.use('/api/coupons', require('./routes/coupons'));