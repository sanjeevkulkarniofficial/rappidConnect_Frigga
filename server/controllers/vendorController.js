const Vendor = require('../models/Vendor');
const Item = require('../models/Item');
const Review = require('../models/Review');
const User = require('../models/User');
const { emitToRooms } = require('../config/socket');
const { escapeRegex, isSafeHttpUrl } = require('../utils/helpers');

exports.getVendors = async (req, res) => {
  try {
    const { search, city, area, category, supportsDelivery, supportsPickup, verifiedOnly } = req.query;

    const inactiveVendorUsers = await User.find({ role: 'vendor', isActive: false }).distinct('_id');
    const query = { userId: { $nin: inactiveVendorUsers } };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (city && city !== 'All') {
      const safeCity = escapeRegex(city);
      if (safeCity) query.city = new RegExp(`^${safeCity}$`, 'i');
    }

    if (area && area !== 'All') {
      const safeArea = escapeRegex(area);
      if (safeArea) query.area = new RegExp(safeArea, 'i');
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
      const safeSearch = escapeRegex(search);
      if (safeSearch) {
        const regex = new RegExp(safeSearch, 'i');
        query.$or = [
          { businessName: regex },
          { description: regex },
          { category: regex },
          { area: regex },
          { city: regex },
        ];
      }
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

    if (req.body.imageUrl !== undefined && !isSafeHttpUrl(req.body.imageUrl)) {
      return res.status(400).json({ message: 'Image URL must start with http:// or https://' });
    }

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        vendor[field] = req.body[field];
      }
    });

    // Enforce logical fulfillment capabilities per category
    if (['Cab', 'Auto', 'Driver'].includes(vendor.category)) {
      vendor.supportsDelivery = false;
      vendor.supportsPickup = false;
    } else if (['Salon', 'Bank', 'Hotel'].includes(vendor.category)) {
      vendor.supportsDelivery = false;
      vendor.supportsPickup = true;
    } else if (!vendor.supportsDelivery && !vendor.supportsPickup) {
      return res.status(400).json({
        message: 'Retail vendors must support at least Home Delivery or Pick up from Shop.',
      });
    }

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
