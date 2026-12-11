const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Vendor = require('../models/Vendor');

const generateToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  addresses: user.addresses,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

exports.register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      role = 'customer',
      businessName,
      category,
      city,
      area,
      address,
      description,
      operatingHours,
      supportsDelivery,
      supportsPickup,
    } = req.body;

    if (!['customer', 'vendor'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role selected for signup' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    if (role === 'vendor' && (!businessName || !category || !city)) {
      return res.status(400).json({
        message: 'Business name, category, and city are required for vendor registration',
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      role,
    });

    let vendor = null;
    if (role === 'vendor') {
      try {
        const isRideCat = ['Cab', 'Auto', 'Driver'].includes(category);
        const isOnSiteCat = ['Salon', 'Bank', 'Hotel'].includes(category);
        const resolvedDelivery =
          isRideCat || isOnSiteCat
            ? false
            : supportsDelivery !== undefined
            ? Boolean(supportsDelivery)
            : true;
        const resolvedPickup = isRideCat
          ? false
          : isOnSiteCat
          ? true
          : supportsPickup !== undefined
          ? Boolean(supportsPickup)
          : true;

        vendor = await Vendor.create({
          userId: user._id,
          businessName,
          category,
          city,
          area: area || '',
          address: address || '',
          phone: phone || '',
          description: description || `${businessName} — serving ${city}`,
          operatingHours: operatingHours || '08:00 AM - 10:00 PM',
          supportsDelivery: resolvedDelivery,
          supportsPickup: resolvedPickup,
          isVerified: false,
        });
      } catch (vendorErr) {
        await User.findByIdAndDelete(user._id);
        return res.status(400).json({ message: vendorErr.message || 'Invalid vendor details' });
      }
    }

    const token = generateToken(user);
    return res.status(201).json({
      token,
      user: sanitizeUser(user),
      vendor,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error during registration' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account has been suspended. Contact support.' });
    }

    let vendor = null;
    if (user.role === 'vendor') {
      vendor = await Vendor.findOne({ userId: user._id });
    }

    const token = generateToken(user);
    return res.status(200).json({
      token,
      user: sanitizeUser(user),
      vendor,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Server error during login' });
  }
};

exports.getMe = async (req, res) => {
  try {
    let vendor = null;
    if (req.user.role === 'vendor') {
      vendor = await Vendor.findOne({ userId: req.user._id });
    }
    return res.status(200).json({ user: req.user, vendor });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch user profile' });
  }
};
