const mongoose = require('mongoose');

const VENDOR_CATEGORIES = [
  'Shopkeeper',
  'Salon',
  'Bank',
  'Cab',
  'Auto',
  'Driver',
  'Hotel',
  'Daily Essentials',
];

const vendorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: VENDOR_CATEGORIES,
      required: [true, 'Category is required'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    area: {
      type: String,
      trim: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    operatingHours: {
      type: String,
      trim: true,
      default: '08:00 AM - 10:00 PM',
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    supportsDelivery: {
      type: Boolean,
      default: true,
    },
    supportsPickup: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

vendorSchema.index({ city: 1, category: 1 });
vendorSchema.index({ businessName: 'text', description: 'text', area: 'text', city: 'text' });

const Vendor = mongoose.model('Vendor', vendorSchema);
Vendor.CATEGORIES = VENDOR_CATEGORIES;

module.exports = Vendor;
