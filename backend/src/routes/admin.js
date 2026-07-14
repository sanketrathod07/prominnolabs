const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { validateCreateSeller } = require('../middleware/validate');

// Secure all admin routes with authentication and check for admin role
router.use(authenticateToken);
router.use(authorizeRole('admin'));

router.post('/sellers', validateCreateSeller, adminController.createSeller);
router.get('/sellers', adminController.listSellers);

module.exports = router;
