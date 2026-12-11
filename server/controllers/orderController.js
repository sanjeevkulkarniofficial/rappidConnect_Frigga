const Order = require('../models/Order');
const Vendor = require('../models/Vendor');
const Item = require('../models/Item');
const User = require('../models/User');
const { emitToRooms } = require('../config/socket');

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

    const resolvedItems = [];
    let totalAmount = 0;

    for (const reqItem of items) {
      const dbItem = await Item.findById(reqItem.itemId);
      if (!dbItem || dbItem.vendorId.toString() !== vendor._id.toString()) {
        return res.status(400).json({ message: 'Invalid item in order' });
      }
      if (!dbItem.isAvailable) {
        return res.status(400).json({ message: `'${dbItem.name}' is currently unavailable` });
      }

      const qty = Math.max(1, Number(reqItem.quantity) || 1);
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
    }

    // Decrement stock for physical product items
    for (const resolved of resolvedItems) {
      const dbItem = await Item.findById(resolved.itemId);
      if (dbItem && dbItem.type === 'product') {
        dbItem.quantity = Math.max(0, dbItem.quantity - resolved.quantity);
        if (dbItem.quantity === 0) {
          dbItem.isAvailable = false;
        }
        await dbItem.save();
      }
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
      return res.status(400).json({ message: 'Only pending orders can be cancelled' });
    }

    order.status = 'Cancelled';
    await order.save();

    if (order.orderType === 'product_order') {
      for (const item of order.items) {
        const dbItem = await Item.findById(item.itemId);
        if (dbItem && dbItem.type === 'product') {
          dbItem.quantity += item.quantity;
          if (dbItem.quantity > 0) dbItem.isAvailable = true;
          await dbItem.save();
        }
      }
    }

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
    const { status, paymentStatus } = req.body;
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
      return res.status(400).json({ message: `Order is already ${order.status}` });
    }

    order.status = status;
    if (paymentStatus && ['Pending', 'Paid'].includes(paymentStatus)) {
      order.paymentStatus = paymentStatus;
    } else if (status === 'Completed') {
      order.paymentStatus = 'Paid';
    }

    await order.save();

    if (status === 'Cancelled' && order.orderType === 'product_order') {
      for (const item of order.items) {
        const dbItem = await Item.findById(item.itemId);
        if (dbItem && dbItem.type === 'product') {
          dbItem.quantity += item.quantity;
          if (dbItem.quantity > 0) dbItem.isAvailable = true;
          await dbItem.save();
        }
      }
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
