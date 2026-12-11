const mongoose = require('mongoose');
const Order = require('../models/Order');
const Vendor = require('../models/Vendor');
const Item = require('../models/Item');
const User = require('../models/User');
const { emitToRooms } = require('../config/socket');

const restoreOrderStock = async (order) => {
  if (order.orderType !== 'product_order') return;
  for (const item of order.items) {
    const dbItem = await Item.findById(item.itemId);
    if (dbItem && dbItem.type === 'product') {
      dbItem.quantity += item.quantity;
      if (dbItem.quantity > 0) dbItem.isAvailable = true;
      await dbItem.save();
    }
  }
};

exports.createOrder = async (req, res) => {
  try {
    const {
      vendorId,
      items,
      orderType,
      fulfillmentMethod,
      deliveryAddress,
      pickupLocation,
      dropLocation,
      scheduledTime,
      paymentStatus,
    } = req.body;

    if (!mongoose.isValidObjectId(vendorId)) {
      return res.status(400).json({ message: 'Invalid vendorId format' });
    }

    if (orderType === 'product_order' && fulfillmentMethod === 'On-Site / Ride') {
      return res.status(400).json({ message: 'Product orders must use Home Delivery or Shop Pickup' });
    }
    if (orderType !== 'product_order' && fulfillmentMethod !== 'On-Site / Ride') {
      return res.status(400).json({ message: 'Service and ride bookings must use On-Site / Ride fulfillment' });
    }

    const vendor = await Vendor.findById(vendorId);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    const vendorOwner = await User.findById(vendor.userId);
    if (!vendorOwner || !vendorOwner.isActive) {
      return res.status(400).json({ message: 'This vendor is currently unavailable' });
    }

    if (fulfillmentMethod === 'Home Delivery' && !vendor.supportsDelivery) {
      return res.status(400).json({ message: 'This vendor does not support Home Delivery' });
    }
    if (fulfillmentMethod === 'Pick up from Shop' && !vendor.supportsPickup) {
      return res.status(400).json({ message: 'This vendor does not support Shop Pickup' });
    }
    if (fulfillmentMethod === 'Home Delivery' && (!deliveryAddress || !deliveryAddress.trim())) {
      return res.status(400).json({ message: 'Delivery address is required for Home Delivery' });
    }
    if (orderType === 'ride_booking' && (!pickupLocation?.trim() || !dropLocation?.trim())) {
      return res.status(400).json({ message: 'Pickup and drop locations are required for ride bookings' });
    }

    const aggregatedQuantities = new Map();
    for (const reqItem of items) {
      if (!mongoose.isValidObjectId(reqItem.itemId)) {
        return res.status(400).json({ message: 'Invalid itemId format in order' });
      }
      const qty = Math.min(100, Math.max(1, Math.floor(Number(reqItem.quantity) || 1)));
      const key = reqItem.itemId.toString();
      aggregatedQuantities.set(key, (aggregatedQuantities.get(key) || 0) + qty);
    }

    const resolvedItems = [];
    const productItemsToDecrement = [];
    let totalAmount = 0;

    for (const [itemId, qty] of aggregatedQuantities.entries()) {
      const dbItem = await Item.findById(itemId);
      if (!dbItem || dbItem.vendorId.toString() !== vendor._id.toString()) {
        return res.status(400).json({ message: 'Invalid item in order' });
      }
      if (!dbItem.isAvailable) {
        return res.status(400).json({ message: `'${dbItem.name}' is currently unavailable` });
      }
      if (orderType === 'product_order' && dbItem.type !== 'product') {
        return res.status(400).json({ message: `'${dbItem.name}' cannot be ordered as a product` });
      }
      if (dbItem.type === 'product' && dbItem.quantity < qty) {
        return res.status(400).json({
          message: `Insufficient stock for '${dbItem.name}' (Available: ${dbItem.quantity})`,
        });
      }

      resolvedItems.push({
        itemId: dbItem._id,
        name: dbItem.name,
        quantity: qty,
        price: dbItem.price,
      });
      totalAmount += dbItem.price * qty;

      if (dbItem.type === 'product') {
        productItemsToDecrement.push({ dbItem, qty });
      }
    }

    for (const { dbItem, qty } of productItemsToDecrement) {
      dbItem.quantity = Math.max(0, dbItem.quantity - qty);
      if (dbItem.quantity === 0) {
        dbItem.isAvailable = false;
      }
      await dbItem.save();
    }

    const order = await Order.create({
      customerId: req.user._id,
      vendorId: vendor._id,
      items: resolvedItems,
      totalAmount,
      orderType,
      fulfillmentMethod,
      deliveryAddress: deliveryAddress || '',
      pickupLocation: pickupLocation || '',
      dropLocation: dropLocation || '',
      scheduledTime: scheduledTime || '',
      status: 'Pending',
      paymentStatus: paymentStatus === 'Paid' ? 'Paid' : 'Pending',
    });

    const populated = await Order.findById(order._id)
      .populate('vendorId', 'businessName category phone address area city imageUrl')
      .populate('customerId', 'name email phone');

    emitToRooms(
      [`vendor:${vendor._id.toString()}`, `user:${req.user._id.toString()}`, 'role:admin'],
      'order:created',
      { order: populated }
    );

    if (orderType === 'product_order') {
      emitToRooms(
        [`vendor:${vendor._id.toString()}`, `vendorWatch:${vendor._id.toString()}`],
        'inventory:updated',
        { vendorId: vendor._id.toString(), action: 'stock_changed' }
      );
    }

    return res.status(201).json({ order: populated });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to place order' });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user._id })
      .populate('vendorId', 'businessName category phone address area city imageUrl')
      .sort({ createdAt: -1 });

    return res.status(200).json({ orders });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch orders' });
  }
};

exports.cancelMyOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this order' });
    }

    if (order.status !== 'Pending') {
      return res.status(400).json({
        message: `Cannot cancel once order is '${order.status}'. Cancellations are only allowed while Pending.`,
      });
    }

    const reason = (req.body?.cancellationReason || '').trim();
    if (reason && reason.length < 4) {
      return res.status(400).json({ message: 'Cancellation reason must be at least 4 characters' });
    }

    order.status = 'Cancelled';
    order.cancelledBy = 'customer';
    order.cancellationReason = reason || 'Cancelled by customer prior to confirmation';
    order.cancelledAt = new Date();
    if (order.paymentStatus === 'Paid') {
      order.paymentStatus = 'Refund Initiated';
    }

    await order.save();
    await restoreOrderStock(order);

    const populated = await Order.findById(order._id)
      .populate('vendorId', 'businessName category phone address area city imageUrl')
      .populate('customerId', 'name email phone');

    emitToRooms(
      [`vendor:${order.vendorId.toString()}`, `user:${order.customerId.toString()}`, 'role:admin'],
      'order:updated',
      { order: populated }
    );

    if (order.orderType === 'product_order') {
      emitToRooms(
        [`vendor:${order.vendorId.toString()}`, `vendorWatch:${order.vendorId.toString()}`],
        'inventory:updated',
        { vendorId: order.vendorId.toString(), action: 'stock_changed' }
      );
    }

    return res.status(200).json({ order: populated });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to cancel order' });
  }
};

exports.getVendorOrders = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor profile not found' });

    const orders = await Order.find({ vendorId: vendor._id })
      .populate('customerId', 'name email phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({ orders });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load vendor orders' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, paymentStatus, cancellationReason } = req.body;
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor profile not found' });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.vendorId.toString() !== vendor._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this order' });
    }

    if (!Order.STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    if (['Completed', 'Cancelled'].includes(order.status)) {
      return res.status(400).json({ message: `Order is already ${order.status} and cannot be modified` });
    }

    const allowedNext = Order.getAllowedVendorTransitions(order);
    if (!allowedNext.includes(status)) {
      if (status === 'Cancelled') {
        return res.status(400).json({
          message: `Cancellation policy violation: orders cannot be cancelled by the vendor after reaching '${order.status}'. Only Pending orders may be declined with a valid reason.`,
        });
      }
      return res.status(400).json({
        message: `Invalid stage transition from '${order.status}' to '${status}'. Allowed next stage(s): ${allowedNext.join(', ')}.`,
      });
    }

    if (status === 'Cancelled') {
      const trimmedReason = (cancellationReason || '').trim();
      if (trimmedReason.length < 5) {
        return res.status(400).json({
          message: 'A clear cancellation reason (minimum 5 characters) is mandatory when declining an order.',
        });
      }
      order.cancelledBy = 'vendor';
      order.cancellationReason = trimmedReason;
      order.cancelledAt = new Date();
      if (order.paymentStatus === 'Paid') {
        order.paymentStatus = 'Refund Initiated';
      }
    } else if (paymentStatus && ['Pending', 'Paid'].includes(paymentStatus)) {
      order.paymentStatus = paymentStatus;
    } else if (status === 'Completed') {
      order.paymentStatus = 'Paid';
    }

    order.status = status;
    await order.save();

    if (status === 'Cancelled') {
      await restoreOrderStock(order);
    }

    const populated = await Order.findById(order._id)
      .populate('customerId', 'name email phone')
      .populate('vendorId', 'businessName category phone address area city imageUrl');

    emitToRooms(
      [`user:${order.customerId.toString()}`, `vendor:${vendor._id.toString()}`, 'role:admin'],
      'order:updated',
      { order: populated }
    );

    if (status === 'Cancelled' && order.orderType === 'product_order') {
      emitToRooms(
        [`vendor:${vendor._id.toString()}`, `vendorWatch:${vendor._id.toString()}`],
        'inventory:updated',
        { vendorId: vendor._id.toString(), action: 'stock_changed' }
      );
    }

    return res.status(200).json({ order: populated });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update order status' });
  }
};
