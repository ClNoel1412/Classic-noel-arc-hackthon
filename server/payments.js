const client = require('./circleClient');

// USDC token ID on Arc Testnet — Circle assigns a tokenId per (token, chain)
// pair. Fetch it once via client.listTokens() or the Console, then hardcode
// it here (or pass CIRCLE_USDC_TOKEN_ID in .env) so we don't look it up on
// every request.
const USDC_TOKEN_ID = process.env.CIRCLE_USDC_TOKEN_ID || '';

async function resolveVendorWallet(vendorId) {
  const map = {
    'vendor-a': process.env.VENDOR_A_WALLET_ID,
    'vendor-b': process.env.VENDOR_B_WALLET_ID,
    'vendor-c': process.env.VENDOR_C_WALLET_ID,
  };
  const walletId = map[vendorId];
  if (!walletId) throw new Error(`No wallet configured for ${vendorId} — check .env`);
  const wallet = await client.getWallet({ id: walletId });
  return { walletId, address: wallet.data.wallet.address };
}

async function payVendor({ vendorId, amount }) {
  const buyerWalletId = process.env.BUYER_WALLET_ID;
  if (!buyerWalletId) throw new Error('BUYER_WALLET_ID not set in .env — run server/setup.js first');
  if (!USDC_TOKEN_ID) throw new Error('CIRCLE_USDC_TOKEN_ID not set in .env — see server/payments.js comment');

  const { walletId: _vendorWalletId, address: destinationAddress } = await resolveVendorWallet(vendorId);

  const idempotencyKey = `pay-${vendorId}-${Date.now()}`;

  const txResponse = await client.createTransaction({
    idempotencyKey,
    walletId: buyerWalletId,
    tokenId: USDC_TOKEN_ID,
    destinationAddress,
    amount: [String(amount)],
    fee: { type: 'level', config: { feeLevel: 'MEDIUM' } },
  });

  const transactionId = txResponse.data.id;

  // Poll until the transaction reaches a terminal state (COMPLETE / FAILED).
  let status = 'INITIATED';
  let attempts = 0;
  let txHash = null;
  while (!['COMPLETE', 'FAILED', 'CANCELLED'].includes(status) && attempts < 20) {
    await new Promise((r) => setTimeout(r, 3000));
    const check = await client.getTransaction({ id: transactionId });
    status = check.data.transaction.state;
    txHash = check.data.transaction.txHash;
    attempts += 1;
  }

  return { transactionId, status, txHash, destinationAddress, amount };
}

module.exports = { payVendor };
