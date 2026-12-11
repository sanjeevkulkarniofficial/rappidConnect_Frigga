const User = require('../models/User');

const toSafeUser = (userDoc) => {
  const obj = userDoc.toObject();
  delete obj.password;
  return obj;
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    await user.save();

    return res.status(200).json({ user: toSafeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update profile' });
  }
};

exports.addAddress = async (req, res) => {
  try {
    const { label, street, city, pincode } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.addresses.push({ label, street, city, pincode });
    await user.save();

    return res.status(201).json({ user: toSafeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to add address' });
  }
};

exports.removeAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.addresses = user.addresses.filter(
      (addr) => addr._id.toString() !== req.params.addressId
    );
    await user.save();

    return res.status(200).json({ user: toSafeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to remove address' });
  }
};
