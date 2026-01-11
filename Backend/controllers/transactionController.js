const Card = require('../models/card');
const Transaction = require('../models/transaction');

exports.buy = async (req, res) => {
  try {
    const { cardId, price } = req.body;
    const card = await Card.findById(cardId);
    if (!card) return res.status(404).json({ message: 'Card not found' });
    if (!card.forSale) return res.status(400).json({ message: 'Card not for sale' });
    card.forSale = false;
    card.owner = req.userId;
    card.lastSale = { price, buyer: req.userId, date: new Date() };
    await card.save();
    const tx = new Transaction({ card: card._id, buyer: req.userId, seller: card.user, price, status: 'completed' });
    await tx.save();
    return res.status(201).json({ message: 'Purchase complete', tx });
  } catch (err) {
    console.error('transaction.buy', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.list = async (req, res) => {
  try {
    const { cardId, price } = req.body;
    const card = await Card.findById(cardId);
    if (!card) return res.status(404).json({ message: 'Card not found' });
    if (String(card.user) !== String(req.userId)) return res.status(403).json({ message: 'Not the owner' });
    card.forSale = true;
    card.salePrice = price;
    await card.save();
    return res.json({ message: 'Card listed', card: { id: card._id, forSale: card.forSale, price } });
  } catch (err) {
    console.error('transaction.list', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.history = async (req, res) => {
  try {
    const { cardId } = req.params;
    const txs = await Transaction.find({ card: cardId }).sort({ date: -1 }).limit(100);
    return res.json({ cardId, history: txs });
  } catch (err) {
    console.error('transaction.history', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.search = async (req, res) => {
  try {
    const { buyer } = req.query;
    const q = {};
    if (buyer) q.buyer = buyer;
    const results = await Transaction.find(q).limit(50).sort({ date: -1 });
    return res.json({ results });
  } catch (err) {
    console.error('transaction.search', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
