const Item = require('../models/Item');
const Vendor = require('../models/Vendor');
const { emitToRooms } = require('../config/socket');
const { isSafeHttpUrl } = require('../utils/helpers');

exports.getItemsByVendor = async (req, res) => {
  try {
    const items = await Item.find({ vendorId: req.params.vendorId }).sort({ createdAt: -1 });
    return res.status(200).json({ items });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load items' });
  }
};

exports.getMyItems = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor profile not found' });

    const items = await Item.find({ vendorId: vendor._id }).sort({ createdAt: -1 });
    return res.status(200).json({ items });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch vendor inventory' });
  }
};

const ALLOWED_TYPES_BY_CATEGORY = {
  Shopkeeper: ['product', 'service'],
  'Daily Essentials': ['product'],
  Salon: ['service'],
  Bank: ['service'],
  Hotel: ['service'],
  Cab: ['ride'],
  Auto: ['ride'],
  Driver: ['ride', 'service'],
};

exports.createItem = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor profile not found' });

    const { name, type, description, price, quantity, unit, isAvailable, imageUrl } = req.body;

    const allowedTypes = ALLOWED_TYPES_BY_CATEGORY[vendor.category] || ['product', 'service', 'ride'];
    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        message: `Vendors in category '${vendor.category}' can only list: ${allowedTypes.join(', ')}`,
      });
    }

    if (imageUrl !== undefined && !isSafeHttpUrl(imageUrl)) {
      return res.status(400).json({ message: 'Image URL must start with http:// or https://' });
    }

    const item = await Item.create({
      vendorId: vendor._id,
      name,
      type,
      description: description || '',
      price: Number(price),
      quantity: quantity !== undefined ? Number(quantity) : 10,
      unit: unit || 'piece',
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
      imageUrl: imageUrl || '',
    });

    emitToRooms(
      [`vendor:${vendor._id.toString()}`, `vendorWatch:${vendor._id.toString()}`],
      'inventory:updated',
      { vendorId: vendor._id.toString(), action: 'created', item }
    );

    return res.status(201).json({ item });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create item' });
  }
};

exports.updateItem = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor profile not found' });

    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.vendorId.toString() !== vendor._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this item' });
    }

    if (req.body.type !== undefined) {
      const allowedTypes = ALLOWED_TYPES_BY_CATEGORY[vendor.category] || ['product', 'service', 'ride'];
      if (!allowedTypes.includes(req.body.type)) {
        return res.status(400).json({
          message: `Vendors in category '${vendor.category}' can only list: ${allowedTypes.join(', ')}`,
        });
      }
    }

    if (req.body.imageUrl !== undefined && !isSafeHttpUrl(req.body.imageUrl)) {
      return res.status(400).json({ message: 'Image URL must start with http:// or https://' });
    }

    const fields = ['name', 'type', 'description', 'price', 'quantity', 'unit', 'isAvailable', 'imageUrl'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        item[field] = req.body[field];
      }
    });

    await item.save();
    emitToRooms(
      [`vendor:${vendor._id.toString()}`, `vendorWatch:${vendor._id.toString()}`],
      'inventory:updated',
      { vendorId: vendor._id.toString(), action: 'updated', item }
    );
    return res.status(200).json({ item });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update item' });
  }
};

exports.deleteItem = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor profile not found' });

    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.vendorId.toString() !== vendor._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    await item.deleteOne();
    emitToRooms(
      [`vendor:${vendor._id.toString()}`, `vendorWatch:${vendor._id.toString()}`],
      'inventory:updated',
      { vendorId: vendor._id.toString(), action: 'deleted', itemId: req.params.id }
    );
    return res.status(200).json({ message: 'Item removed successfully', id: req.params.id });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete item' });
  }
};
