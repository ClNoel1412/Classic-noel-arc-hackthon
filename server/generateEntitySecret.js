// Run this ONCE, before server/setup.js: `node server/generateEntitySecret.js`
//
// The entity secret is NOT something you find in the Circle console — it's a
// cryptographic key you generate yourself, then register with Circle using
// your API key. Circle never sees the raw secret itself, only an encrypted
// version of it (the "ciphertext").
//
// This script:
//   1. Generates a random 32-byte hex entity secret
//   2. Registers it with Circle (using your CIRCLE_API_KEY from .env)
//   3. Prints the entity secret to paste into .env as CIRCLE_ENTITY_SECRET
//   4. Downloads a recovery file — Circle's official backup for this secret,
//      in case you ever lose it. Store it somewhere safe, NOT in git.
require('dotenv').config();
const crypto = require('crypto');
const { registerEntitySecretCiphertext } = require('@circle-fin/developer-controlled-wallets');

const apiKey = process.env.CIRCLE_API_KEY;

if (!apiKey) {
  console.error('CIRCLE_API_KEY is missing. Add it to .env first, then rerun this.');
  process.exit(1);
}

async function main() {
  const entitySecret = crypto.randomBytes(32).toString('hex');

  console.log('\nGenerated a new entity secret. Registering it with Circle...\n');

  const response = await registerEntitySecretCiphertext({
    apiKey,
    entitySecret,
  });

  console.log('=== SUCCESS ===\n');
  console.log('Paste this line into your .env file:');
  console.log(`CIRCLE_ENTITY_SECRET=${entitySecret}\n`);
  console.log(
    'A recovery file (recovery_file_<timestamp>.dat) was also saved in this folder.\n' +
    'Keep it somewhere safe and private — it is Circle\'s official backup for this\n' +
    'secret. Do not commit it to git or share it.\n'
  );
  if (response?.data?.recoveryFile) {
    console.log('Recovery file content was also returned directly by the API (same data, just in case).');
  }
  console.log('\nNext step: run `node server/setup.js` to create your wallets.');
}

main().catch((err) => {
  console.error('Failed to register entity secret:', err.response?.data || err.message);
  process.exit(1);
});
