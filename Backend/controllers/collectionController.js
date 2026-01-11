// controllers/collectionController.js
const Collection = require('../models/collections');

exports.getCollections = async (req, res) => {
  try {
    const collections = await Collection.find().populate('cards');
    res.json(collections);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createCollection = async (req, res) => {
  const collection = new Collection({
    userId: req.body.userId,
    cards: req.body.cards,
  });

  try {
    const newCollection = await collection.save();
    res.status(201).json(newCollection);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getCollectionById = async (req, res) => {
  try {
    const c = await Collection.findById(req.params.id).populate('cards');
    if (!c) return res.status(404).json({ message: 'Collection not found' });
    return res.json(c);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.updateCollection = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const c = await Collection.findByIdAndUpdate(id, updates, { new: true });
    if (!c) return res.status(404).json({ message: 'Collection not found' });
    return res.json(c);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.deleteCollection = async (req, res) => {
  try {
    const { id } = req.params;
    const removed = await Collection.findByIdAndDelete(id);
    if (!removed) return res.status(404).json({ message: 'Collection not found' });
    return res.json({ message: 'Collection deleted', id });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.searchByName = async (req, res) => {
  try {
    const q = req.query.q || '';
    const results = await Collection.find({ name: { $regex: q, $options: 'i' } }).limit(50);
    return res.json({ results });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};


// // Function to update food value
// const updateFoodValue = async () => {
//     try {
//         const collections = await Collection.find();
//         collections.forEach(async (collection) => {
//             collection.food += 100;
//             await collection.save();
//         });
//         console.log('Food values updated successfully');
//     } catch (err) {
//         console.error('Error updating food values:', err);
//     }
// };

// // Schedule the updateFoodValue function to run at midnight
// cron.schedule('0 0 * * *', () => {
//     console.log('Running the scheduled task to update food values at midnight');
//     updateFoodValue();
// });