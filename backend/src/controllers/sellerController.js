const fs = require('fs');
const path = require('path');
const { Product, User } = require('../models');
const { generateProductPDF } = require('../utils/pdfGenerator');

// Adds a new product along with multiple brand items
const addProduct = async (req, res) => {
  const uploadedFiles = req.files || [];

  try {
    const { name, description, brands } = req.body;
    const sellerId = req.user.id;

    // Map uploaded files to brands sequentially by index
    const brandsData = brands.map((brand, index) => {
      const file = uploadedFiles[index];
      return {
        name: brand.name,
        detail: brand.detail || '',
        price: brand.price,
        image: file ? file.filename : null
      };
    });

    // Create the Product document (atomic save)
    const product = await Product.create({
      name,
      description,
      sellerId,
      brands: brandsData
    });

    return res.status(201).json({
      message: 'Product added successfully',
      product
    });
  } catch (error) {
    // Clean up uploaded files from disk to prevent junk accumulation
    uploadedFiles.forEach(file => {
      try {
        const filePath = path.join(__dirname, '..', '..', 'uploads', file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (err) {
        // fail silently for file cleanup in catch block
      }
    });

    return res.status(500).json({ message: 'Failed to add product', error: error.message });
  }
};

// Lists products created by the authenticated seller with pagination
const listProducts = async (req, res) => {
  try {
    const sellerId = req.user.id;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = (page - 1) * limit;

    const count = await Product.countDocuments({ sellerId });
    const products = await Product.find({ sellerId })
      .skip(offset)
      .limit(limit)
      .sort({ createdAt: -1 });

    const totalPages = Math.ceil(count / limit);

    return res.status(200).json({
      products,
      pagination: {
        totalItems: count,
        totalPages,
        currentPage: page,
        limit
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to list products', error: error.message });
  }
};

// Deletes a product and its associated brands & images
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const sellerId = req.user.id;

    // Check if product exists and belongs to the logged-in seller
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.sellerId.toString() !== sellerId.toString()) {
      return res.status(403).json({ message: 'Unauthorized to delete this product' });
    }

    // Delete brand images from uploads folder
    product.brands.forEach(brand => {
      if (brand.image) {
        try {
          const filePath = path.join(__dirname, '..', '..', 'uploads', brand.image);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (err) {
          // ignore cleanup errors
        }
      }
    });

    // Delete the product
    await product.deleteOne();

    return res.status(200).json({ message: 'Product and all associated brands deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete product', error: error.message });
  }
};

// Generates and streams the product details PDF
const viewProductPDF = async (req, res) => {
  try {
    const { id } = req.params;
    const sellerId = req.user.id;

    // Fetch product and populate seller information
    const product = await Product.findById(id).populate('sellerId', 'name email');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Verify if the owner seller still exists
    if (!product.sellerId) {
      return res.status(404).json({ message: 'Product owner seller profile no longer exists' });
    }

    // Only the seller who owns the product can download the PDF
    if (product.sellerId._id.toString() !== sellerId.toString()) {
      return res.status(403).json({ message: 'Unauthorized to view this product PDF' });
    }

    // Set headers for PDF streaming
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="product_${product._id}.pdf"`);

    // Map sellerId to seller for the PDF generator compatibility
    const productObj = product.toObject();
    productObj.seller = productObj.sellerId;

    // Generate and pipe the PDF to the response
    generateProductPDF(productObj, res);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to generate PDF', error: error.message });
  }
};

module.exports = {
  addProduct,
  listProducts,
  deleteProduct,
  viewProductPDF
};
