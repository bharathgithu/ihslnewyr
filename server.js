// Local start: node --env-file=.env server.js
const app = require('./app');
const port = process.env.PORT || 3000;

app.init()
  .then(({ mail }) => mail.verify())
  .then(() => app.listen(port, () => console.log(`Running on http://localhost:${port}`)))
  .catch(e => { console.error('Startup failed:', e.message); process.exit(1); });
