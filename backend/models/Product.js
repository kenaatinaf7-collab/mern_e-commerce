const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, default: '' },
    brand: { type: String, default: '' },
    image: { type: String, default: '' },
    countInStock: { type: Number, default: 0, min: 0 },
    specs: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true } // gives createdAt / updatedAt (routes use createdAt)
);

module.exports = mongoose.model('Product', productSchema);