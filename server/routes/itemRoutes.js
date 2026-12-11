const express = require('express');
const { body } = require('express-validator');
const {
  getItemsByVendor,
  getMyItems,
  createItem,
  updateItem,
  deleteItem,
} = require('../controllers/itemController');
const { protect, authorize, validateRequest } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/vendor/:vendorId', getItemsByVendor);
router.get('/my', protect, authorize('vendor'), getMyItems);

router.post(
  '/',
  protect,
  authorize('vendor'),
  [
    body('name').trim().notEmpty().withMessage('Item name is required'),
    body('type').isIn(['product', 'service', 'ride']).withMessage('Type must be product, service, or ride'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
    body('quantity').optional().isInt({ min: 0 }).withMessage('Quantity must be 0 or greater'),
  ],
  validateRequest,
  createItem
);

router.put(
  '/:id',
  protect,
  authorize('vendor'),
  [
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
    body('quantity').optional().isInt({ min: 0 }).withMessage('Quantity must be 0 or greater'),
  ],
  validateRequest,
  updateItem
);

router.delete('/:id', protect, authorize('vendor'), deleteItem);

module.exports = router;
