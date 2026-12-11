const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Order = require('../models/Order');
const { emitToRooms } = require('../config/socket');
const { escapeRegex } = require('../utils/helpers');

exports.getAnalytics = async (req, res) => {
  try {
    const [
      totalCustomers,
      totalVendors,
      verifiedVendors,
      totalOrders,
      pendingOrders,
      completedOrders,
      revenueAgg,
      categoryVendorsAgg,
      recentOrders,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Vendor.countDocuments(),
      Vendor.countDocuments({ isVerified: true }),
      Order.countDocuments(),
      Order.countDocuments({ status: 'Pending' }),
      Order.countDocuments({ status: 'Completed' }),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, grossValue: { $sum: '$totalAmount' } } },
      ]),
      Vendor.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 }, avgRating: { $avg: '$rating' } } },
        { $sort: { count: -1 } },
      ]),
      Order.find()
        .populate('customerId', 'name email')
        .populate('vendorId', 'businessName category')
        .sort({ createdAt: -1 })
        .limit(6),
    ]);

    const grossPlatformValue = revenueAgg.length > 0 ? revenueAgg[0].grossValue : 0;

    // Also get order counts & revenue per vendor category
    const orderCategoryAgg = await Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      {
        $lookup: {
          from: 'vendors',
          localField: 'vendorId',
          foreignField: '_id',
          as: 'vendor',
        },
      },
      { $unwind: '$vendor' },
      {
        $group: {
          _id: '$vendor.category',
          orders: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
    ]);

    const orderStatsByCategory = {};
    orderCategoryAgg.forEach((item) => {
      orderStatsByCategory[item._id] = { orders: item.orders, revenue: item.revenue };
    });

    const categoryBreakdown = Vendor.CATEGORIES.map((category) => {
      const found = categoryVendorsAgg.find((c) => c._id === category);
      const ordStats = orderStatsByCategory[category] || { orders: 0, revenue: 0 };
      return {
        category,
        vendors: found ? found.count : 0,
        avgRating: found ? Math.round((found.avgRating || 0) * 10) / 10 : 0,
        orders: ordStats.orders,
        revenue: ordStats.revenue,
      };
    });

    return res.status(200).json({
      kpis: {
        totalCustomers,
        totalVendors,
        verifiedVendors,
        totalOrders,
        pendingOrders,
        completedOrders,
        grossPlatformValue,
      },
      categoryBreakdown,
      recentOrders,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load admin analytics' });
  }
};

exports.getAllVendors = async (req, res) => {
  try {
    const { search, category, city } = req.query;
    const query = {};
    if (category && category !== 'All') query.category = category;
    if (city && city !== 'All') {
      const safeCity = escapeRegex(city);
      if (safeCity) query.city = new RegExp(`^${safeCity}$`, 'i');
    }
    if (search && search.trim()) {
      const safeSearch = escapeRegex(search);
      if (safeSearch) {
        const regex = new RegExp(safeSearch, 'i');
        query.$or = [{ businessName: regex }, { area: regex }, { city: regex }, { phone: regex }];
      }
    }

    const vendors = await Vendor.find(query)
      .populate('userId', 'name email phone isActive')
      .sort({ createdAt: -1 });

    const orderCounts = await Order.aggregate([
      { $group: { _id: '$vendorId', count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
    ]);
    const statsMap = {};
    orderCounts.forEach((o) => {
      statsMap[o._id.toString()] = { orders: o.count, revenue: o.revenue };
    });

    const enriched = vendors.map((v) => ({
      ...v.toObject(),
      orderCount: statsMap[v._id.toString()]?.orders || 0,
      totalRevenue: statsMap[v._id.toString()]?.revenue || 0,
    }));

    return res.status(200).json({ vendors: enriched });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load vendors' });
  }
};

exports.toggleVendorVerify = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id).populate('userId', 'name email phone isActive');
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    const nextVerify =
      req.body.isVerified !== undefined ? Boolean(req.body.isVerified) : !vendor.isVerified;

    if (nextVerify && vendor.userId && vendor.userId.isActive === false) {
      return res.status(400).json({
        message: 'Cannot verify a suspended vendor account. Reactivate the account first.',
      });
    }

    vendor.isVerified = nextVerify;
    await vendor.save();

    emitToRooms(
      ['public:discovery', `vendorWatch:${vendor._id.toString()}`, `vendor:${vendor._id.toString()}`, 'role:admin'],
      'vendor:updated',
      { vendor }
    );

    return res.status(200).json({ vendor });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update vendor verification' });
  }
};

exports.getAllCustomers = async (req, res) => {
  try {
    const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });

    const orderStats = await Order.aggregate([
      { $group: { _id: '$customerId', count: { $sum: 1 }, spent: { $sum: '$totalAmount' } } },
    ]);
    const statsMap = {};
    orderStats.forEach((o) => {
      statsMap[o._id.toString()] = { orders: o.count, spent: o.spent };
    });

    const enriched = customers.map((c) => ({
      ...c.toObject(),
      orderCount: statsMap[c._id.toString()]?.orders || 0,
      totalSpent: statsMap[c._id.toString()]?.spent || 0,
    }));

    return res.status(200).json({ customers: enriched });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load customers' });
  }
};

exports.toggleUserActive = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot suspend an administrator account' });
    }

    user.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !user.isActive;
    await user.save();

    emitToRooms([`user:${user._id.toString()}`, 'role:admin'], 'account:status', {
      userId: user._id.toString(),
      isActive: user.isActive,
    });

    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update user status' });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const { status, orderType } = req.query;
    const query = {};
    if (status && status !== 'All') query.status = status;
    if (orderType && orderType !== 'All') query.orderType = orderType;

    const orders = await Order.find(query)
      .populate('customerId', 'name email phone')
      .populate('vendorId', 'businessName category city area phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({ orders });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load orders' });
  }
};
