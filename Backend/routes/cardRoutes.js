const express = require('express');
const router = express.Router();
const cardController = require('../controllers/cardController');
const middleware = require('../middleware/middleware');
const { body, param, query } = require('express-validator');

// list cards with optional pagination
router.get('/', [query('limit').optional().toInt(), query('skip').optional().toInt()], cardController.getCards);

// create new card (owner must be provided in body)
router.post(
	'/',
	[body('name').isString().isLength({ min: 2 }), body('theme').isString().notEmpty()],
	cardController.createCard
);

// get a user's card collection
router.get('/get/card-collection', [query('user_id').isMongoId()], cardController.getCardCollection);

// get by id
router.get('/:id', [param('id').isMongoId()], cardController.getCardById);

// update
router.put('/:id', [param('id').isMongoId()], cardController.updateCard);

// delete
router.delete('/:id', [param('id').isMongoId()], cardController.deleteCard);

// search
router.get('/search/by-name', [query('q').optional().isString()], cardController.searchCards);

// upload card image - demo uses `middleware.upload` to handle multipart form
router.post('/:id/upload', [param('id').isMongoId(), middleware.upload.single('image')], cardController.uploadImage);

module.exports = router;
