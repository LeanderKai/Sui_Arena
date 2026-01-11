const multer = require('multer');
const jwt = require('jsonwebtoken');

// backend/middleware/multerMiddleware.js

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({ storage: storage });

// Secure JWT token verification middleware
function verifyToken(req, res, next) {
  const auth = req.get('authorization') || req.get('Authorization') || req.get('x-auth-token');
  if (!auth) return res.status(401).json({ message: 'No authorization token provided' });

  const parts = auth.split(' ');
  const token = parts.length === 2 && parts[0].toLowerCase() === 'bearer' ? parts[1] : parts[0];
  if (!token) return res.status(401).json({ message: 'Invalid token format' });

  try {
    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-change-in-production');
    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    } else if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    return res.status(401).json({ message: 'Token verification failed' });
  }
}

module.exports = {
  upload,
  verifyToken,
};
