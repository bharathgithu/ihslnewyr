const express = require('express');
const { rateLimit } = require('express-rate-limit');
const crypto = require('crypto');
const path = require('path');
const emailTemplate = require('./email-template');

const EMAIL = /^[a-z0-9][a-z0-9._%+-]{0,63}@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;
// Letters in any language, plus spaces, dots, apostrophes and hyphens
const NAME = /^\p{L}[\p{L}\p{M} .'’-]{1,59}$/u;
const COOLDOWN = 10 * 60 * 1000;

module.exports = function createApp({ vouchers, stats, sendMail, domainOk, config }) {
  const app = express();
  if (config.trustProxy) app.set('trust proxy', 1);
  app.use(express.json({ limit: '2kb' }));
  app.use(express.static(path.join(__dirname, 'public')));
  const limit = max => rateLimit({ windowMs: 15 * 60 * 1000, limit: max, message: { error: 'busy' } });

  app.post('/api/hit/:key', limit(300), async (req, res) => {
    if (['visit', 'ai', 'ros2'].includes(req.params.key))
      await stats.updateOne({ _id: req.params.key }, { $inc: { count: 1 } }, { upsert: true });
    res.json({ ok: true });
  });

  // One code per email; the unique indexes on email and code guarantee it
  async function findOrCreate(email, name) {
    for (let i = 0; i < 50; i++) {
      const old = await vouchers.findOne({ email });
      if (old) return old;
      const code = 'NY27-' + String(crypto.randomInt(10000)).padStart(4, '0');
      const doc = { name, email, code, createdAt: new Date() };
      try { await vouchers.insertOne(doc); return doc; }
      catch (e) { if (e.code !== 11000) throw e; } // duplicate: try again
    }
    throw new Error('Could not generate a unique code');
  }

  app.post('/api/voucher', limit(60), async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const name = String(req.body?.name || '').trim().replace(/\s+/g, ' ');
    if (!NAME.test(name)) return res.status(400).json({ error: 'name' });
    if (email.length > 100 || !EMAIL.test(email) || email.includes('..') || !(await domainOk(email.split('@')[1])))
      return res.status(400).json({ error: 'email' });
    if (Date.now() > config.lastDate) return res.status(403).json({ error: 'closed' });
    const v = await findOrCreate(email, name);
    // Claim the send slot first so repeated clicks do not send repeated emails
    const claim = await vouchers.updateOne(
      { email, $or: [{ lastSentAt: null }, { lastSentAt: { $lt: new Date(Date.now() - COOLDOWN) } }] },
      { $set: { name, lastSentAt: new Date() } });
    if (!claim.modifiedCount) return res.json({ sent: true });
    try {
      await sendMail({ to: email, ...emailTemplate(v.code, email, name) });
    } catch (e) {
      console.error('Email failed:', e.message);
      await vouchers.updateOne({ email }, { $set: { lastSentAt: null } });
      return res.status(502).json({ error: 'mail' });
    }
    res.json({ sent: true });
  });

  app.get('/api/admin', limit(30), async (req, res) => {
    const hash = s => crypto.createHash('sha256').update(String(s)).digest();
    if (!crypto.timingSafeEqual(hash(req.get('x-admin-password')), hash(config.adminPassword)))
      return res.status(401).json({ error: 'password' });
    const counts = Object.fromEntries((await stats.find().toArray()).map(s => [s._id, s.count]));
    const list = await vouchers.find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
    res.json({ counts, list });
  });

  app.use((err, req, res, next) => { console.error(err); res.status(err.status || 500).json({ error: 'server' }); });
  return app;
};
