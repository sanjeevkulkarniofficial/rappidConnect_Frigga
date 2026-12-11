const express = require('express');
const { body } = require('express-validator');
const {
  getVendors,
  getVendorFilters,
  getVendorById,
  getMyVendorProfile,
  updateMyVendorProfile,
} = require('../controllers/vendorController');
const { protect, authorize, validateRequest, validateObjectId } = require('../middleware/authMiddleware');
const Vendor = require('../models/Vendor');

const router = express.Router();

router.get('/filters', getVendorFilters);
router.get('/me', protect, authorize('vendor'), getMyVendorProfile);
router.put(
  '/me',
  protect,
  authorize('vendor'),
  [
    body('businessName').optional().trim().notEmpty().withMessage('Business name cannot be empty'),
    body('category')
      .optional()
      .isIn(Vendor.CATEGORIES)
      .withMessage('Invalid vendor category'),
    body('city').optional().trim().notEmpty().withMessage('City cannot be empty'),
  ],
  validateRequest,
  updateMyVendorProfile
);

router.get('/', getVendors);
router.get('/:id', validateObjectId('id'), getVendorById);

module.exports = router;
