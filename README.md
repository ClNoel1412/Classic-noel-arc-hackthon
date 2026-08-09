# Classic Noel — Agentic Stablecoin Settlement on Arc

**Track 4 — Best Agentic Economy Experience on Arc**
Ignyte × Circle Stablecoin Commerce Stack Challenge

An AI agent that takes a customer's payment, evaluates real vendor quotes, and settles real USDC on Arc Testnet — either paying a single winning vendor, or automatically splitting one payment across five real counterparties (vendor, logistics, tax reserve, platform fee, merchant profit).

## Live Demo

- **Single-vendor mode:** `/index.html`
- **Multi-party split mode:** `/split.html`
- **Standalone wallet-connect demo:** `/connect.html`

## What It Actually Does

Two real, working settlement models, both using genuine Circle Developer-Controlled Wallets on Arc Testnet — no mocked transactions.

### 1. Single-Vendor Procurement (`index.html`)
1. Submit a procurement request (item, quantity, target price).
2. The agent (`agent.js`) scores three simulated vendor quotes on price (50%), delivery (25%), and reliability (25%), and picks a winner with plain-English reasoning.
3. Clicking "Settle" fires a real USDC transfer from the buyer wallet to the winning vendor's wallet on Arc Testnet.

### 2. Multi-Party Split Settlement (`split.html`)
1. Same request → quotes → agent reasoning flow as above.
2. Instead of settling immediately, the customer **connects their own wallet** (MetaMask) and pays the exact quoted total directly to the merchant's buyer wallet, in real USDC on Arc.
3. Once that payment lands, the agent automatically splits it across **five** real wallets in one flow:
   - Vendor Payout — 58%
   - Logistics — 14.5%
   - Tax Reserve — 9%
   - Platform Fee — 2.5%
   - Merchant Profit — 16%
4. Each leg is an independent real transaction, individually verifiable on [ArcScan](https://testnet.arcscan.app), with a printable receipt per leg.

See `classic-noel-architecture.png` for the full system diagram.

## Tech Stack

- **Backend:** Node.js + Express
- **Payments:** Circle Developer-Controlled Wallets API (`@circle-fin/developer-controlled-wallets` + raw REST calls for the transfer step — see Circle Product Feedback below)
- **Chain:** Arc Testnet (chain ID `5042002`), where USDC is the native gas token
- **Customer wallet connect:** raw `window.ethereum` calls (MetaMask), no external wallet library
- 
take note
- server/
index.js              — Express server, all API routes
agent.js               — vendor scoring/decision logic
vendors.js              — simulated vendor quote generator
circleClient.js         — Circle SDK client init
payments.js             — single-vendor real settlement (raw REST transfer)
splitPayments.js        — multi-party real settlement (5 legs)
setup.js                — one-time: creates buyer + 3 vendor wallets
setupSplitWallets.js     — one-time: creates logistics/tax/platform/merchant wallets
generateEntitySecret.js  — one-time: generates + registers your entity secret
public/
index.html / app.js      — single-vendor UI
split.html / split.js     — multi-party split UI (includes real wallet connect)
connect.html              — standalone wallet-connect demo

continuation
## Setup

### 1. Circle credentials
1. Sign up at [console.circle.com](https://console.circle.com/signup).
2. Create an API key under **API & Client Keys**. Add it to Secrets as `CIRCLE_API_KEY`.
3. Generate and register your entity secret (Circle doesn't hand you this — you generate it):
   
node server/generateEntitySecret.js

node server/setup.js              # buyer + 3 vendor wallets
node server/setupSplitWallets.js  # logistics, tax, platform, merchant wallets

Paste all printed wallet IDs into Secrets.

### 3. Get the USDC token ID
Arc uses USDC as its native gas token, so each wallet actually holds **two** USDC balances — a native one (18 decimals) and an ERC-20 one (6 decimals). Real transfers use the **native** token ID. Check yours with:
node -e “require(‘dotenv’).config(); require(’./server/circleClient’).getWalletTokenBalance({id: process.env.BUYER_WALLET_ID}).then(r => console.log(JSON.stringify(r.data, null, 2)))”

Set `CIRCLE_USDC_TOKEN_ID` to the entry where `isNative: true`.

### 4. Fund the buyer wallet
Get testnet USDC from [faucet.circle.com](https://faucet.circle.com) (select Arc Testnet), sent to your buyer wallet's address (printed by `setup.js`).

### 5. Run it
npm install
npm start


## Circle Product Feedback

**Why we chose these products:**
USDC + Developer-Controlled Wallets were the right fit because our use case needed programmatic control over multiple wallets (buyer, several vendors, and four split-recipient roles) without asking end users to manage their own custodial infrastructure, while still allowing a real customer-owned wallet to pay in.

**What worked well:**
- Developer-Controlled Wallets made it straightforward to spin up and manage many wallets (8 total across both flows) under one entity.
- Polling transaction status until `COMPLETE` gave a clean, reliable way to confirm real settlement before showing a receipt.
- Arc Testnet using USDC as the native gas token is a genuinely elegant design — it means "gas" and "the money being moved" are the same asset, which simplified our balance/funding mental model once we understood it.

**What could be improved:**
- The `@circle-fin/developer-controlled-wallets` SDK's `createTransaction()` helper returned a generic "API parameter invalid" error with no field-level detail on failure, even for straightforward mistakes (a plural/singular parameter name mismatch, a non-UUID idempotency key). We had to bypass the SDK and call the raw REST transfer endpoint directly to get real error messages — this cost significant debugging time that better error surfacing would have prevented.
- It wasn't obvious upfront that Arc wallets hold **two** distinct USDC balances (native vs. ERC-20) with different token IDs, decimals, and use cases. Clearer documentation or a warning in the wallet-creation response would help a lot here.
- Entity secret setup (generate locally → register via API → never shown again) is a reasonable security model, but the console UI doesn't clearly point developers to this step — we initially expected to find it in the dashboard.

**Recommendations:**
- Have the SDK's thrown errors include the full response body from Circle's API by default, not just a generic code/message.
- Add a note directly in the wallet/balance API response distinguishing "this is your gas token" from "this is your spendable ERC-20 balance" for chains like Arc where they differ.

## Known Limitations

- Vendor quotes are simulated (randomized within realistic ranges) — no real vendor API exists for this demo.
- `connect.html` is a standalone wallet-connect demonstration; the fully wired connect → pay → settle flow lives in `split.html`.
- This is testnet-only. No real funds are used anywhere in this project.

- **Frontend:** Vanilla HTML/CSS/JS, no framework

## Project Structure
