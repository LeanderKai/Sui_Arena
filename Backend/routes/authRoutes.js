const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();

const middleware = require('../middleware/middleware');
const authController = require('../controllers/authController');

// Helper - unified error responder
function respondValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }
  return null;
}

// POST /auth/signup
router.post(
  '/signup',
  [
    body('username').isString().isLength({ min: 3 }).trim(),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }),
  ],
  authController.signup
);

// POST /auth/login
router.post(
  '/login',
  [body('email').isEmail(), body('password').isString().notEmpty()],
  authController.login
);

// GET /auth/me - protected
router.get('/me', middleware.verifyToken, authController.me);

// POST /auth/change-password - protected
router.post(
  '/change-password',
  middleware.verifyToken,
  [body('oldPassword').isString(), body('newPassword').isLength({ min: 8 })],
  authController.changePassword
);

// POST /auth/forgot - begins a password reset flow
router.post('/forgot', [body('email').isEmail()], authController.forgot);

// GET /auth/transactions - get user transactions
router.get('/transactions', middleware.verifyToken, authController.transactions);

module.exports = router;
