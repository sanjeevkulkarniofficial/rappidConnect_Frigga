const express = require('express');
const { body } = require('express-validator');
const { updateProfile, addAddress, removeAddress } = require('../controllers/userController');
const { protect, validateRequest, validateObjectId } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.put(
  '/profile',
  [body('name').optional().trim().notEmpty().withMessage('Name cannot be empty')],
  validateRequest,
  updateProfile
);

router.post(
  '/addresses',
  [
    body('label').trim().notEmpty().withMessage('Address label is required'),
    body('street').trim().notEmpty().withMessage('Street address is required'),
    body('city').trim().notEmpty().withMessage('City is required'),
    body('pincode').trim().notEmpty().withMessage('Pincode is required'),
  ],
  validateRequest,
  addAddress
);

router.delete('/addresses/:addressId', validateObjectId('addressId'), removeAddress);

module.exports = router;
