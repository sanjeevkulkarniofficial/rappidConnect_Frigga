const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Ready for Pickup',
  'Completed',
  'Cancelled',
];

const orderSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: [(v) => Array.isArray(v) && v.length > 0, 'At least one item is required'],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    orderType: {
      type: String,
      enum: ['product_order', 'service_booking', 'ride_booking'],
      required: true,
    },
    fulfillmentMethod: {
      type: String,
      enum: ['Home Delivery', 'Pick up from Shop', 'On-Site / Ride'],
      required: true,
    },
    deliveryAddress: {
      type: String,
      trim: true,
      default: '',
    },
    pickupLocation: {
      type: String,
      trim: true,
      default: '',
    },
    dropLocation: {
      type: String,
      trim: true,
      default: '',
    },
    scheduledTime: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Pending',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Refund Initiated'],
      default: 'Pending',
    },
    cancelledBy: {
      type: String,
      enum: ['customer', 'vendor', ''],
      default: '',
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: '',
    },
    cancelledAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Forward-only state machine: vendor can only decline/cancel at 'Pending' before confirming
const getAllowedVendorTransitions = (order) => {
  if (!order || ['Completed', 'Cancelled'].includes(order.status)) return [];

  if (order.orderType === 'product_order') {
    const dispatchStep =
      order.fulfillmentMethod === 'Home Delivery' ? 'Out for Delivery' : 'Ready for Pickup';
    switch (order.status) {
      case 'Pending':
        return ['Confirmed', 'Cancelled'];
      case 'Confirmed':
        return ['Preparing'];
      case 'Preparing':
        return [dispatchStep];
      case 'Out for Delivery':
      case 'Ready for Pickup':
        return ['Completed'];
      default:
        return [];
    }
  }

  // service_booking or ride_booking
  switch (order.status) {
    case 'Pending':
      return ['Confirmed', 'Cancelled'];
    case 'Confirmed':
      return ['Completed'];
    default:
      return [];
  }
};

const Order = mongoose.model('Order', orderSchema);
Order.STATUSES = ORDER_STATUSES;
Order.getAllowedVendorTransitions = getAllowedVendorTransitions;

module.exports = Order;
