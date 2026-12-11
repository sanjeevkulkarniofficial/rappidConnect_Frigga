const express = require('express');
const {
  getAnalytics,
  getAllVendors,
  toggleVendorVerify,
  getAllCustomers,
  toggleUserActive,
  getAllOrders,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/analytics', getAnalytics);
router.get('/vendors', getAllVendors);
router.patch('/vendors/:id/verify', toggleVendorVerify);
router.get('/customers', getAllCustomers);
router.patch('/users/:userId/toggle-active', toggleUserActive);
router.get('/orders', getAllOrders);

module.exports = router;
