const express = require('express');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const router = express.Router();

// Webhook receiver - generic and extensible
// This file demonstrates validating a signature and handling multiple event types.

function respondValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }
  return null;
}

// Helper: verify HMAC signature header against secret
function verifySignature(secret, payload, signatureHeader) {
  if (!signatureHeader) return false;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  // timing-safe compare
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
}

// POST /webhook/receive
router.post(
  '/receive',
  [body('eventType').isString(), body('data').exists()],
  async (req, res) => {
    if (respondValidationErrors(req, res)) return;

    // Raw body may be required to verify signature; many frameworks give access to it.
    // For this demo we assume payload comes from req.body and signature in header 'x-signature'.
    const signature = req.get('x-signature');
    const secret = process.env.WEBHOOK_SECRET;
    if (!secret) {
      console.error('WEBHOOK_SECRET environment variable not set');
      return res.status(500).json({ message: 'Server configuration error' });
    }
    const payload = JSON.stringify(req.body);

    try {
      const ok = verifySignature(secret, payload, signature);
      if (!ok) return res.status(401).json({ message: 'Invalid signature' });

      const { eventType, data } = req.body;
      switch (eventType) {
        case 'card.minted':
          // handle minted event
          // e.g., update DB, notify users
          console.log('Webhook: card minted', data);
          break;
        case 'transaction.completed':
          console.log('Webhook: tx completed', data);
          break;
        case 'user.signup':
          console.log('Webhook: user signup', data);
          break;
        default:
          console.log('Webhook: unknown event', eventType, data);
      }

      return res.json({ message: 'Event processed' });
    } catch (err) {
      console.error('Webhook processing error', err);
      return res.status(500).json({ message: 'Server error' });
    }
  }
);

// POST /webhook/test-sign - helper route (dev only) to generate a valid signature
router.post('/test-sign', [body('payload').exists()], (req, res) => {
  const payload = JSON.stringify(req.body.payload);
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'Server configuration error' });
  }
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return res.json({ signature: sig, payload });
});

module.exports = router;
