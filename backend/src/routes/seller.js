const express = require('express');
const router = express.Router();
const sellerController = require('../controllers/sellerController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { validateAddProduct } = require('../middleware/validate');

// Authenticate all seller routes and check role
router.use(authenticateToken);
router.use(authorizeRole('seller'));

// Add product (requires image upload first, then manual validation)
router.post('/products', upload.array('images'), validateAddProduct, sellerController.addProduct);

// Get seller's own products list (paginated)
router.get('/products', sellerController.listProducts);

// Delete product
router.delete('/products/:id', sellerController.deleteProduct);

// View/Stream PDF for a specific product
router.get('/products/:id/pdf', sellerController.viewProductPDF);

module.exports = router;
