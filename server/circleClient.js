// Wraps the real Circle Developer-Controlled Wallets SDK.
// Docs: https://developers.circle.com/wallets/dev-controlled/create-your-first-wallet
require('dotenv').config();
const { initiateDeveloperControlledWalletsClient } = require('@circle-fin/developer-controlled-wallets');

if (!process.env.CIRCLE_API_KEY || !process.env.CIRCLE_ENTITY_SECRET) {
  console.warn(
    '[circleClient] Missing CIRCLE_API_KEY or CIRCLE_ENTITY_SECRET in .env — ' +
    'wallet/payment calls will fail until these are set. See .env.example.'
  );
}

const client = initiateDeveloperControlledWalletsClient({
  apiKey: process.env.CIRCLE_API_KEY,
  entitySecret: process.env.CIRCLE_ENTITY_SECRET,
});

module.exports = client;
