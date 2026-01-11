const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const router = express.Router();

const middleware = require('../middleware/middleware');
const Card = require('../models/card');

function respondValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }
  return null;
}

// POST /tx/buy - create a buy transaction for a card
router.post(
  '/buy',
  middleware.verifyToken,
  [body('cardId').isMongoId(), body('price').isNumeric({ min: 0 })],
  async (req, res) => {
    if (respondValidationErrors(req, res)) return;
    try {
      const { cardId, price } = req.body;
      const card = await Card.findById(cardId);
      if (!card) return res.status(404).json({ message: 'Card not found' });
      if (!card.forSale) return res.status(400).json({ message: 'Card is not for sale' });
      
      // Mark as sold in a simple flow; in production use atomic tx or blockchain ops
      card.forSale = false;
      card.owner = req.userId;
      card.lastSale = { price, buyer: req.userId, date: new Date() };
      await card.save();

      // Record a lightweight transaction log (not implemented as model here)
      const tx = { id: `tx-${Date.now()}`, cardId, price, buyer: req.userId, date: new Date() };
      return res.status(201).json({ message: 'Purchase complete', tx });
    } catch (err) {
      console.error('Buy transaction error', err);
      return res.status(500).json({ message: 'Server error' });
    }
  }
);

// POST /tx/list - list a card for sale
router.post(
  '/list',
  middleware.verifyToken,
  [body('cardId').isMongoId(), body('price').isNumeric({ min: 0 })],
  async (req, res) => {
    if (respondValidationErrors(req, res)) return;
    try {
      const { cardId, price } = req.body;
      const card = await Card.findById(cardId);
      if (!card) return res.status(404).json({ message: 'Card not found' });
      if (String(card.owner) !== String(req.userId)) return res.status(403).json({ message: 'Not the owner' });
      card.forSale = true;
      card.salePrice = price;
      await card.save();
      return res.json({ message: 'Card listed', card: { id: card._id, forSale: card.forSale, price: price } });
    } catch (err) {
      console.error('List transaction error', err);
      return res.status(500).json({ message: 'Server error' });
    }
  }
);

// GET /tx/history/:cardId - get transaction-like history for a card (demo)
router.get('/history/:cardId', [param('cardId').isMongoId()], async (req, res) => {
  if (respondValidationErrors(req, res)) return;
  try {
    const card = await Card.findById(req.params.cardId);
    if (!card) return res.status(404).json({ message: 'Card not found' });
    // Using lastSale only for demonstration
    return res.json({ cardId: card._id, lastSale: card.lastSale || null });
  } catch (err) {
    console.error('History error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// GET /tx/search - query transactions by filters (demo, in-memory)
router.get('/search', [query('buyer').optional().isMongoId(), query('limit').optional().toInt()], async (req, res) => {
  try {
    // Demo: there is no transaction collection in this repo; return a fake set
    const sample = [];
    for (let i = 0; i < (req.query.limit || 5); i++) sample.push({ id: `tx-sample-${i}`, amount: Math.floor(Math.random() * 100), buyer: req.query.buyer || null, date: new Date() });
    return res.json({ results: sample });
  } catch (err) {
    console.error('Search tx error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
