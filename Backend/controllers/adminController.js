const User = require('../models/user');
const Collection = require('../models/collections');

exports.listUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -resetToken');
    return res.json({ users, count: users.length });
  } catch (err) {
    console.error('admin.listUsers', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.changeRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.role = role;
    await user.save();
    return res.json({ message: 'Role updated', id: user._id, role: user.role });
  } catch (err) {
    console.error('admin.changeRole', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const removed = await User.findByIdAndDelete(id);
    if (!removed) return res.status(404).json({ message: 'User not found' });
    return res.json({ message: 'User deleted', id });
  } catch (err) {
    console.error('admin.deleteUser', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.createCollection = async (req, res) => {
  try {
    const { name, description } = req.body;
    const existing = await Collection.findOne({ name });
    if (existing) return res.status(409).json({ message: 'Collection exists' });
    const c = new Collection({ name, description, userId: req.userId, cards: [], food: 0 });
    await c.save();
    return res.status(201).json({ message: 'Collection created', id: c._id });
  } catch (err) {
    console.error('admin.createCollection', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.stats = async (req, res) => {
  try {
    const users = await User.countDocuments();
    const collections = await Collection.countDocuments();
    return res.json({ users, collections, timestamp: Date.now() });
  } catch (err) {
    console.error('admin.stats', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
