const express = require('express');
const { body } = require('express-validator');
const {
  createOrder,
  getMyOrders,
  cancelMyOrder,
  getVendorOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorize, validateRequest, validateObjectId } = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/',
  protect,
  authorize('customer'),
  [
    body('vendorId').notEmpty().withMessage('Vendor ID is required'),
    body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    body('orderType')
      .isIn(['product_order', 'service_booking', 'ride_booking'])
      .withMessage('Invalid order type'),
    body('fulfillmentMethod')
      .isIn(['Home Delivery', 'Pick up from Shop', 'On-Site / Ride'])
      .withMessage('Invalid fulfillment method'),
  ],
  validateRequest,
  createOrder
);

router.get('/my', protect, authorize('customer'), getMyOrders);
router.patch('/:id/cancel', protect, authorize('customer'), validateObjectId('id'), cancelMyOrder);

router.get('/vendor', protect, authorize('vendor'), getVendorOrders);
router.patch(
  '/:id/status',
  protect,
  authorize('vendor'),
  validateObjectId('id'),
  [body('status').notEmpty().withMessage('Status is required')],
  validateRequest,
  updateOrderStatus
);

module.exports = router;
