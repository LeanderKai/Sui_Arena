const WebhookEvent = require('../models/webhook');

exports.receive = async (req, res) => {
  try {
    const { eventType, data } = req.body;
    const e = new WebhookEvent({ eventType, payload: data, receivedAt: Date.now(), signature: req.get('x-signature') || null });
    await e.save();
    // handle event types in an extensible way (demo)
    console.log('webhook.receive', eventType, data);
    return res.json({ message: 'Event recorded', id: e._id });
  } catch (err) {
    console.error('webhook.receive', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.testSign = async (req, res) => {
  try {
    const payload = req.body.payload || {};
    return res.json({ payload, message: 'Test signature helper' });
  } catch (err) {
    console.error('webhook.testSign', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.list = async (req, res) => {
  try {
    const events = await WebhookEvent.find().sort({ receivedAt: -1 }).limit(100);
    return res.json({ events });
  } catch (err) {
    console.error('webhook.list', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
