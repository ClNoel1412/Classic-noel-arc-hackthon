// Run this ONCE: `node server/setup.js`
// It creates a real Circle wallet set + 4 real Arc-testnet wallets
// (1 buyer/agent wallet + 3 vendor wallets), then prints the IDs so you
// can paste them into your .env file.
require('dotenv').config();
const client = require('./circleClient');

const BLOCKCHAIN = process.env.BLOCKCHAIN || 'ARC-TESTNET';

async function main() {
  console.log('Creating wallet set...');
  const walletSetResponse = await client.createWalletSet({
    name: 'Agentic Procurement Demo',
  });
  const walletSetId = walletSetResponse.data.walletSet.id;
  console.log('Wallet set created:', walletSetId);

  console.log(`Creating 4 wallets on ${BLOCKCHAIN} (1 buyer + 3 vendors)...`);
  const walletsResponse = await client.createWallets({
    blockchains: [BLOCKCHAIN, BLOCKCHAIN, BLOCKCHAIN, BLOCKCHAIN],
    count: 4,
    walletSetId,
  });

  const wallets = walletsResponse.data.wallets;
  const [buyer, vendorA, vendorB, vendorC] = wallets;

  console.log('\n=== Wallets created — paste these into your .env file ===\n');
  console.log(`BUYER_WALLET_ID=${buyer.id}`);
  console.log(`VENDOR_A_WALLET_ID=${vendorA.id}`);
  console.log(`VENDOR_B_WALLET_ID=${vendorB.id}`);
  console.log(`VENDOR_C_WALLET_ID=${vendorC.id}\n`);

  console.log('Wallet addresses (fund the buyer wallet from the testnet faucet):');
  console.log(`Buyer address:    ${buyer.address}`);
  console.log(`Vendor A address: ${vendorA.address}`);
  console.log(`Vendor B address: ${vendorB.address}`);
  console.log(`Vendor C address: ${vendorC.address}`);
  console.log('\nGet testnet USDC from: https://faucet.circle.com/');
}

main().catch((err) => {
  console.error('Setup failed:', err.response?.data || err.message);
  process.exit(1);
});
