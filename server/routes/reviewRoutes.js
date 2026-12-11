const express = require('express');
const { body } = require('express-validator');
const { createReview, getVendorReviews } = require('../controllers/reviewController');
const { protect, authorize, validateRequest } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/vendor/:vendorId', getVendorReviews);

router.post(
  '/',
  protect,
  authorize('customer'),
  [
    body('vendorId').notEmpty().withMessage('Vendor ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  ],
  validateRequest,
  createReview
);

module.exports = router;
