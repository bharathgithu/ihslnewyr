// Runs the API with in-memory stand-ins for MongoDB and email
const assert = require('assert'), createApp = require('./create-app');
const rows = [], sent = [];
const vouchers = {
  findOne: async q => rows.find(r => r.email === q.email),
  insertOne: async d => { if (rows.some(r => r.code === d.code || r.email === d.email)) throw { code: 11000 }; rows.push(d); },
  updateOne: async (q, u) => { const r = rows.find(x => x.email === q.email);
    if (q.$or && r.lastSentAt && r.lastSentAt > q.$or[1].lastSentAt.$lt) return { modifiedCount: 0 };
    Object.assign(r, u.$set); return { modifiedCount: 1 }; }
};
const server = createApp({ vouchers, stats: {}, domainOk: async () => true, sendMail: async m => sent.push(m),
  config: { adminPassword: 'x', lastDate: Date.now() + 1e6 } }).listen(0, async () => {
  const post = (email, name = 'Anu Nair') => fetch(`http://localhost:${server.address().port}/api/voucher`, { method: 'POST',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email }) }).then(r => r.status);
  try {
    assert.equal(await post('bad@'), 400);
    assert.equal(await post('c@example.com', '<b>'), 400);
    assert.equal(await post('a@example.com'), 200);
    assert.equal(await post('A@example.com'), 200);
    assert.equal(await post('b@example.com'), 200);
    assert.equal(rows.length, 2); assert.equal(sent.length, 2);
    assert.match(rows[0].code, /^NY27-\d{4}$/); assert.notEqual(rows[0].code, rows[1].code);
    assert(sent[0].html.includes(rows[0].code) && sent[0].html.includes('a@example.com'));
    assert.equal(sent[0].attachments[0].cid, 'ihublogo');
    assert.equal(rows[0].name, 'Anu Nair');
    assert(sent[0].html.includes('Hello Anu Nair,') && sent[0].text.includes('Hello Anu Nair,'));
    console.log('All tests passed');
  } catch (e) { console.error(e.message); process.exitCode = 1; }
  server.close();
});
