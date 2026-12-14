const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    percent: { type: Number, required: true, min: 1, max: 90 },
    active: { type: Boolean, default: true },
    expiresAt: { type: Date },
    usageLimit: { type: Number, default: 0, min: 0 }, // 0 = unlimited
    used: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Returns the coupon only if it can be used right now
couponSchema.statics.findValid = async function (code) {
  if (typeof code !== 'string') return null;
  const coupon = await this.findOne({ code: code.trim().toUpperCase(), active: true });
  if (!coupon) return null;
  if (coupon.expiresAt && coupon.expiresAt < new Date()) return null;
  if (coupon.usageLimit > 0 && coupon.used >= coupon.usageLimit) return null;
  return coupon;
};

module.exports = mongoose.model('Coupon', couponSchema);