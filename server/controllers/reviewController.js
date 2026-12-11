const mongoose = require('mongoose');
const Review = require('../models/Review');
const Vendor = require('../models/Vendor');
const { emitToRooms } = require('../config/socket');

exports.createReview = async (req, res) => {
  try {
    const { vendorId, rating, comment } = req.body;
    if (!mongoose.isValidObjectId(vendorId)) {
      return res.status(400).json({ message: 'Invalid vendorId format' });
    }
    const vendor = await Vendor.findById(vendorId);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    const review = await Review.create({
      customerId: req.user._id,
      vendorId,
      rating: Number(rating),
      comment: comment || '',
    });

    const populated = await Review.findById(review._id).populate('customerId', 'name');
    const updatedVendor = await Vendor.findById(vendorId);

    const payload = {
      vendorId: vendorId.toString(),
      review: populated,
      vendorRating: updatedVendor.rating,
      reviewCount: updatedVendor.reviewCount,
    };

    emitToRooms(
      [`vendorWatch:${vendorId.toString()}`, `vendor:${vendorId.toString()}`, 'public:discovery'],
      'review:created',
      payload
    );

    return res.status(201).json(payload);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to submit review' });
  }
};

exports.getVendorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ vendorId: req.params.vendorId })
      .populate('customerId', 'name')
      .sort({ createdAt: -1 });
    return res.status(200).json({ reviews });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch reviews' });
  }
};
