const User = require('../models/user');
const Transaction = require('../models/transaction');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
    
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already registered' });
    
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = new User({ name: username, email, password: hashedPassword });
    await user.save();
    return res.status(201).json({ message: 'User created', id: user._id });
  } catch (err) {
    console.error('auth.signup', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) return res.status(401).json({ message: 'Invalid credentials' });
    
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'fallback-secret-change-in-production',
      { expiresIn: '24h' }
    );
    
    return res.json({ 
      message: 'Authenticated', 
      token, 
      user: { id: user._id, email: user.email, name: user.name } 
    });
  } catch (err) {
    console.error('auth.login', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user });
  } catch (err) {
    console.error('auth.me', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters' });
    }
    
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    const isValidOldPassword = await bcrypt.compare(oldPassword, user.password);
    if (!isValidOldPassword) return res.status(403).json({ message: 'Old password mismatch' });
    
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);
    user.password = hashedNewPassword;
    await user.save();
    return res.json({ message: 'Password updated' });
  } catch (err) {
    console.error('auth.changePassword', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.forgot = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'No account for that email' });
    
    const resetToken = jwt.sign(
      { userId: user._id, purpose: 'password-reset' },
      process.env.JWT_SECRET || 'fallback-secret-change-in-production',
      { expiresIn: '1h' }
    );
    
    user.resetToken = resetToken;
    user.resetTokenExpiry = Date.now() + 1000 * 60 * 60;
    await user.save();
    return res.json({ message: 'Reset started', resetToken });
  } catch (err) {
    console.error('auth.forgot', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// demo: list user transactions
exports.transactions = async (req, res) => {
  try {
    const tx = await Transaction.find({ buyer: req.userId }).limit(50).sort({ date: -1 });
    return res.json({ transactions: tx });
  } catch (err) {
    console.error('auth.transactions', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
