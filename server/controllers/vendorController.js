const Vendor = require('../models/Vendor');
const Item = require('../models/Item');
const Review = require('../models/Review');
const User = require('../models/User');
const { emitToRooms } = require('../config/socket');

exports.getVendors = async (req, res) => {
  try {
    const { search, city, area, category, supportsDelivery, supportsPickup, verifiedOnly } = req.query;

    const inactiveVendorUsers = await User.find({ role: 'vendor', isActive: false }).distinct('_id');
    const query = { userId: { $nin: inactiveVendorUsers } };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (city && city !== 'All') {
      query.city = new RegExp(`^${city.trim()}$`, 'i');
    }

    if (area && area !== 'All') {
      query.area = new RegExp(area.trim(), 'i');
    }

    if (supportsDelivery === 'true') {
      query.supportsDelivery = true;
    }

    if (supportsPickup === 'true') {
      query.supportsPickup = true;
    }

    if (verifiedOnly === 'true') {
      query.isVerified = true;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { businessName: regex },
        { description: regex },
        { category: regex },
        { area: regex },
        { city: regex },
      ];
    }

    const vendors = await Vendor.find(query).sort({ isVerified: -1, rating: -1, createdAt: -1 });
    return res.status(200).json({ vendors });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch vendors' });
  }
};

exports.getVendorFilters = async (req, res) => {
  try {
    const inactiveVendorUsers = await User.find({ role: 'vendor', isActive: false }).distinct('_id');
    const vendors = await Vendor.find({ userId: { $nin: inactiveVendorUsers } }).select('city area');

    const citiesSet = new Set();
    const areasByCity = {};

    vendors.forEach((v) => {
      if (v.city) {
        citiesSet.add(v.city);
        if (!areasByCity[v.city]) areasByCity[v.city] = new Set();
        if (v.area) areasByCity[v.city].add(v.area);
      }
    });

    const cities = Array.from(citiesSet).sort();
    const areasMap = {};
    Object.keys(areasByCity).forEach((c) => {
      areasMap[c] = Array.from(areasByCity[c]).sort();
    });

    return res.status(200).json({
      cities,
      areasMap,
      categories: Vendor.CATEGORIES,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load filters' });
  }
};

exports.getVendorById = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id).populate('userId', 'name email isActive');
    if (!vendor || (vendor.userId && vendor.userId.isActive === false)) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    const [items, reviews] = await Promise.all([
      Item.find({ vendorId: vendor._id }).sort({ isAvailable: -1, createdAt: -1 }),
      Review.find({ vendorId: vendor._id })
        .populate('customerId', 'name')
        .sort({ createdAt: -1 }),
    ]);

    return res.status(200).json({ vendor, items, reviews });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch vendor details' });
  }
};

exports.getMyVendorProfile = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found' });
    }
    return res.status(200).json({ vendor });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch vendor profile' });
  }
};

exports.updateMyVendorProfile = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found' });
    }

    const allowedFields = [
      'businessName',
      'category',
      'description',
      'address',
      'city',
      'area',
      'phone',
      'operatingHours',
      'imageUrl',
      'supportsDelivery',
      'supportsPickup',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        vendor[field] = req.body[field];
      }
    });

    await vendor.save();
    emitToRooms(
      ['public:discovery', `vendorWatch:${vendor._id.toString()}`, `vendor:${vendor._id.toString()}`, 'role:admin'],
      'vendor:updated',
      { vendor }
    );
    return res.status(200).json({ vendor });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update vendor profile' });
  }
};
