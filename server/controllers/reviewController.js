const Review = require('../models/Review');
const Vendor = require('../models/Vendor');

exports.createReview = async (req, res) => {
  try {
    const { vendorId, rating, comment } = req.body;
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

    return res.status(201).json({
      review: populated,
      vendorRating: updatedVendor.rating,
      reviewCount: updatedVendor.reviewCount,
    });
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
