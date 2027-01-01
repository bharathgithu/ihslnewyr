// Entry point used by Vercel (and by server.js locally): exports a ready Express app
const express = require('express');
const { MongoClient } = require('mongodb');
const nodemailer = require('nodemailer');
const dns = require('dns').promises;
const createApp = require('./create-app');
const env = process.env;

async function build() {
  const missing = ['MONGODB_URI', 'SMTP_USER', 'SMTP_PASS', 'ADMIN_PASSWORD'].filter(k => !env[k]);
  if (missing.length) throw new Error('Missing environment variables: ' + missing.join(', '));
  const client = new MongoClient(env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  const db = client.db(env.DB_NAME || 'ihub');
  const vouchers = db.collection('vouchers');
  await vouchers.createIndex({ email: 1 }, { unique: true });
  await vouchers.createIndex({ code: 1 }, { unique: true });

  const port = Number(env.SMTP_PORT || 465);
  const mail = nodemailer.createTransport({ host: env.SMTP_HOST || 'smtp.gmail.com', port,
    secure: port === 465, auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } });

  // Reject domains that cannot receive mail (ignore temporary DNS errors)
  const domainOk = d => dns.resolveMx(d).then(r => r.some(x => x.exchange && x.exchange !== '.'),
    e => !['ENOTFOUND', 'ENODATA'].includes(e.code));

  const handler = createApp({ vouchers, stats: db.collection('stats'), domainOk,
    sendMail: m => mail.sendMail({ from: `"IHUB School of Learning" <${env.SMTP_USER}>`, ...m }),
    config: { adminPassword: env.ADMIN_PASSWORD, trustProxy: env.TRUST_PROXY === '1' || !!env.VERCEL,
      lastDate: Date.parse('2027-01-07T23:59:59+05:30') } });
  return { handler, mail };
}

// Connect once and reuse the connection; try again if it failed
let ready;
const init = () => ready ||= build().catch(e => { ready = null; throw e; });

const app = express();
app.get('/', (req, res) => res.redirect('/index.html'));
app.use((req, res, next) => init().then(({ handler }) => handler(req, res, next)).catch(e => {
  console.error('Startup failed:', e.message);
  res.status(500).json({ error: 'server' });
}));

app.init = init;
module.exports = app;
