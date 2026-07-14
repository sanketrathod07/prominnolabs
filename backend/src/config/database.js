const mongoose = require('mongoose');
require('dotenv').config();

// Connects to MongoDB database using the environment URI
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/prominno';
    await mongoose.connect(mongoURI);
  } catch (error) {
    console.error('MongoDB Connection Error:', error.message);
    throw error;
  }
};

module.exports = connectDB;
