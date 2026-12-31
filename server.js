const { MongoClient } = require('mongodb');
const nodemailer = require('nodemailer');
const dns = require('dns').promises;
const createApp = require('./app');
const env = process.env;

for (const k of ['MONGODB_URI', 'SMTP_USER', 'SMTP_PASS', 'ADMIN_PASSWORD'])
  if (!env[k]) throw new Error(`Missing ${k} in .env`);

(async () => {
  const client = await new MongoClient(env.MONGODB_URI).connect();
  const db = client.db(env.DB_NAME || 'ihub');
  const vouchers = db.collection('vouchers');
  await vouchers.createIndex({ email: 1 }, { unique: true });
  await vouchers.createIndex({ code: 1 }, { unique: true });

  const port = Number(env.SMTP_PORT || 465);
  const mail = nodemailer.createTransport({ host: env.SMTP_HOST || 'smtp.gmail.com', port,
    secure: port === 465, auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } });
  await mail.verify();

  // Reject domains that cannot receive mail (ignore temporary DNS errors)
  const domainOk = d => dns.resolveMx(d).then(r => r.some(x => x.exchange && x.exchange !== '.'),
    e => !['ENOTFOUND', 'ENODATA'].includes(e.code));

  createApp({ vouchers, stats: db.collection('stats'), domainOk,
    sendMail: m => mail.sendMail({ from: `"IHUB School of Learning" <${env.SMTP_USER}>`, ...m }),
    config: { adminPassword: env.ADMIN_PASSWORD, trustProxy: env.TRUST_PROXY === '1',
      lastDate: Date.parse('2027-01-06T23:59:59+05:30') }
  }).listen(env.PORT || 3000, () => console.log(`Running on http://localhost:${env.PORT || 3000}`));
})().catch(e => { console.error('Startup failed:', e.message); process.exit(1); });
