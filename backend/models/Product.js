const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Maqaan meeshaa barbaachisaa dha'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, "Brand meeshaa galchuu dhiisuun hin danda'amu"],
    },
    category: {
      type: String,
      required: [true, 'Gosa (Category) meeshaa filadhu'],
      enum: ['Laptops', 'Smartphones', 'Tablets', 'Accessories', 'Audio', 'Gaming'],
    },
    price: {
      type: Number,
      required: [true, 'Gatii meeshaa galchi'],
      default: 0,
    },
    countInStock: {
      type: Number,
      required: true,
      default: 0,
    },
    description: {
      type: String,
      required: true,
    },
    // Ispecification meeshaa elektirooniksii bal'inaan
    specifications: {
      ram: { type: String, default: '' },
      storage: { type: String, default: '' },
      processor: { type: String, default: '' },
      screenSize: { type: String, default: '' },
      battery: { type: String, default: '' },
    },
    image: {
      type: String,
      required: [true, 'Fakkii meeshaa galchuun barbaachisaa dha'],
    },
    rating: {
      type: Number,
      default: 0,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model('Product', productSchema);

module.exports = Product;