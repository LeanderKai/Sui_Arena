const express = require('express');
const router = express.Router();
const collectionController = require('../controllers/collectionController');
const middleware = require('../middleware/middleware');

// base collection listing and creation
router.get('/', collectionController.getCollections);
router.post('/', middleware.verifyToken, collectionController.createCollection);

// additional collection endpoints for longer file
router.get('/:id', collectionController.getCollectionById);
router.patch('/:id', middleware.verifyToken, collectionController.updateCollection);
router.delete('/:id', middleware.verifyToken, collectionController.deleteCollection);

// search collections by name (demo)
router.get('/search/by-name', collectionController.searchByName);

module.exports = router;
