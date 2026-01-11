const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const router = express.Router();

const middleware = require('../middleware/middleware');
const User = require('../models/user');
const Collection = require('../models/collections');

function respondValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }
  return null;
}

// All admin routes require admin role
router.use(middleware.verifyToken);
router.use(async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user || user.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
    next();
  } catch (err) {
    console.error('Admin middleware error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// GET /admin/users - paginated users
router.get('/users', [query('page').optional().toInt(), query('limit').optional().toInt()], async (req, res) => {
  if (respondValidationErrors(req, res)) return;
  const page = Math.max(1, req.query.page || 1);
  const limit = Math.min(100, Math.max(1, req.query.limit || 20));
  try {
    const users = await User.find().select('-password -resetToken').skip((page - 1) * limit).limit(limit);
    const total = await User.countDocuments();
    return res.json({ users, page, limit, total });
  } catch (err) {
    console.error('List users error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /admin/user/:id/role - change user role
router.patch('/user/:id/role', [param('id').isMongoId(), body('role').isIn(['user', 'moderator', 'admin'])], async (req, res) => {
  if (respondValidationErrors(req, res)) return;
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.role = req.body.role;
    await user.save();
    return res.json({ message: 'Role updated', user: { id: user._id, role: user.role } });
  } catch (err) {
    console.error('Update role error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /admin/user/:id - remove a user
router.delete('/user/:id', [param('id').isMongoId()], async (req, res) => {
  if (respondValidationErrors(req, res)) return;
  try {
    const r = await User.findByIdAndDelete(req.params.id);
    if (!r) return res.status(404).json({ message: 'User not found' });
    return res.json({ message: 'User deleted' });
  } catch (err) {
    console.error('Delete user error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// POST /admin/collection - create a collection with extended metadata
router.post(
  '/collection',
  [body('name').isString().isLength({ min: 2 }), body('description').optional().isString()],
  async (req, res) => {
    if (respondValidationErrors(req, res)) return;
    try {
      const { name, description } = req.body;
      const existing = await Collection.findOne({ name });
      if (existing) return res.status(409).json({ message: 'Collection exists' });
      const collection = new Collection({ name, description, createdBy: req.userId, metadata: req.body.metadata || {} });
      await collection.save();
      return res.status(201).json({ message: 'Collection created', id: collection._id });
    } catch (err) {
      console.error('Create collection error', err);
      return res.status(500).json({ message: 'Server error' });
    }
  }
);

// GET /admin/stats - aggregated platform stats (demo)
router.get('/stats', async (req, res) => {
  try {
    const users = await User.countDocuments();
    const collections = await Collection.countDocuments();
    // Add more aggregates as needed
    return res.json({ users, collections, timestamp: Date.now() });
  } catch (err) {
    console.error('Stats error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
