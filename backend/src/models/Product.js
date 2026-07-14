const mongoose = require('mongoose');

const BrandSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  detail: {
    type: String,
    trim: true
  },
  image: {
    type: String, // Stored relative filename of uploaded file
    default: null
  },
  price: {
    type: Number,
    required: true,
    default: 0.00
  }
});

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  brands: {
    type: [BrandSchema],
    default: []
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', ProductSchema);
