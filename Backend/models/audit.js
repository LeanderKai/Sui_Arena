const mongoose = require('mongoose');

const auditSchema = new mongoose.Schema({
  action: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  meta: { type: Object },
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Audit', auditSchema);
