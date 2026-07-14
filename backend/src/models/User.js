const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  mobileNo: {
    type: String,
    trim: true
  },
  gender: {
    type: String,
    trim: true
  },
  country: {
    type: String,
    trim: true
  },
  state: {
    type: String,
    trim: true
  },
  skills: {
    type: [String],
    default: []
  },
  role: {
    type: String,
    enum: ['admin', 'seller'],
    default: 'seller'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', UserSchema);
