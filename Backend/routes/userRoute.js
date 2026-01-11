const express = require('express');
const router = express.Router();
const userController = require('../controllers/usercontroller');
const middleware = require('../middleware/middleware');

// users overview
router.get('/', userController.getUsers);

// individual user
router.get('/:id', userController.getUserById || (async (req, res) => { res.status(404).json({ message: 'Not implemented' }); }));

// battle deck operations
router.get('/get/battle-deck', userController.getBattleDeck);
router.post('/add/battle-deck', middleware.verifyToken, userController.addToBattleDeck);

// login and wallet operations
router.post('/login', userController.loginUser);
router.post('/update/wallet-address', middleware.verifyToken, userController.updateWalletAddress);

// tokens and updates
router.post('/update/tokens', middleware.verifyToken, userController.updateTokens);

// extended demo: remove user (admin-only in production)
router.delete('/:id', middleware.verifyToken, userController.removeUser || (async (req, res) => { res.status(403).json({ message: 'Forbidden (demo)' }); }));

module.exports = router;