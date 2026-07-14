const bcrypt = require('bcryptjs');
const { User } = require('../models');

// Creates a new seller profile (Admin authorization required)
const createSeller = async (req, res) => {
  try {
    const { name, email, password, mobileNo, gender, country, state, skills } = req.body;

    // Check email uniqueness
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email address is already in use by another account' });
    }

    // Securely hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the seller record
    const seller = await User.create({
      name,
      email,
      password: hashedPassword,
      mobileNo,
      gender,
      country,
      state,
      skills,
      role: 'seller'
    });

    return res.status(201).json({
      message: 'Seller account created successfully',
      seller: {
        id: seller._id,
        name: seller.name,
        email: seller.email,
        mobileNo: seller.mobileNo,
        gender: seller.gender,
        country: seller.country,
        state: seller.state,
        skills: seller.skills,
        role: seller.role,
        createdAt: seller.createdAt
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create seller profile', error: error.message });
  }
};

// Lists registered sellers with pagination
const listSellers = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = (page - 1) * limit;

    // Get total count of sellers
    const count = await User.countDocuments({ role: 'seller' });

    // Fetch paginated sellers selecting required fields
    const sellers = await User.find({ role: 'seller' })
      .select('name email mobileNo gender country state skills createdAt')
      .skip(offset)
      .limit(limit)
      .sort({ createdAt: -1 });

    const totalPages = Math.ceil(count / limit);

    return res.status(200).json({
      sellers,
      pagination: {
        totalItems: count,
        totalPages,
        currentPage: page,
        limit
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to list sellers', error: error.message });
  }
};

module.exports = {
  createSeller,
  listSellers
};
