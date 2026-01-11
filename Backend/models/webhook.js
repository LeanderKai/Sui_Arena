const mongoose = require('mongoose');

const webhookSchema = new mongoose.Schema({
  eventType: { type: String, required: true },
  payload: { type: Object },
  receivedAt: { type: Date, default: Date.now },
  signature: { type: String },
});

module.exports = mongoose.model('WebhookEvent', webhookSchema);
