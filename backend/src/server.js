const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const connectDB = require('./config/database');
const { User } = require('./models');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const sellerRoutes = require('./routes/seller');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware registration
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// API Routes mounting
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/seller', sellerRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.status(200).json({ status: 'active', message: 'Prominno MERN backend running.' });
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(status).json({
    status: 'error',
    message
  });
});

// Synchronize Database and Seed Admin User
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    
    // Auto-seed default Admin if none exists
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const defaultAdminPassword = 'AdminPassword123!';
      const hashedPassword = await bcrypt.hash(defaultAdminPassword, 10);
      
      await User.create({
        name: 'System Admin',
        email: 'admin@prominno.com',
        password: hashedPassword,
        role: 'admin',
        mobileNo: '9999999999',
        gender: 'Male',
        country: 'India',
        state: 'Delhi',
        skills: ['Management', 'Administration']
      });
    }

    if (process.env.NODE_ENV !== 'test') {
      app.listen(PORT, () => {
        console.log(`Backend server running on port ${PORT}`);
      });
    }
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

const dbInitPromise = startServer();
app.dbInitPromise = dbInitPromise;

module.exports = app;