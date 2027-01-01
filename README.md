# IHUB voucher app
1. Install Node.js 20.6 or newer, and get MongoDB (local, or a free MongoDB Atlas cluster).
2. `npm install`
3. `cp .env.example .env` and fill it in. For Gmail, turn on 2-Step Verification and create an App Password.
4. `npm start`, then open http://localhost:3000 (admin: http://localhost:3000/admin.html)
5. `npm test` checks validation and code generation without a database or email.

The voucher email wording is in `email-template.js`. After changing it, restart or redeploy.
Codes are NY27- plus 4 digits, so there are at most 10,000 of them.
