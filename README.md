# Classic Noel — Autonomous Procurement Agent (Track 4: Agentic Economy)

An agent that requests quotes from 3 vendors, scores them on price/delivery/
reliability, and settles the winning vendor in real USDC on **Arc Testnet**
via Circle's Developer-Controlled Wallets.

## What's real vs. simulated

- **Real**: wallet creation, USDC transfer, on-chain transaction hash, agent
  scoring logic — all live calls to Circle's testnet infrastructure.
- **Simulated**: the 3 vendors themselves (there's no real vendor API to call
  for a hackathon demo — this is standard practice and expected).

## Setup (do this once)

### 1. Get your Circle credentials
1. Sign up at https://console.circle.com/signup
2. In the left sidebar, go to **API & Client Keys → Create a key → API Key**.
   Copy it — it looks like `TEST_API_KEY:xxxxx:yyyyy`.
3. Open `.env` (see step 3 below to create it) and paste it in as
   `CIRCLE_API_KEY=TEST_API_KEY:xxxxx:yyyyy`
4. The **entity secret** is different — it's not in the console at all. You
   generate it yourself, then register it with Circle. Once your API key is
   in `.env`, run:
   ```
   node server/generateEntitySecret.js
   ```
   This prints a line like `CIRCLE_ENTITY_SECRET=...` — paste that into
   `.env` too. It also saves a small recovery file; keep it somewhere safe,
   don't commit it to git.

### 2. Install Node.js
If you don't have it: download the **LTS version** from https://nodejs.org
(the installer does everything — just click through it).

### 3. Get this project running
Easiest path if you're not comfortable with a terminal: upload this whole
folder to **Replit** (replit.com) — it detects Node projects automatically
and gives you a terminal + a live URL for free, no local install needed.

If working locally, open a terminal in this folder and run:

```
npm install
cp .env.example .env
```

Then open `.env` in any text editor and paste in your API key and entity
secret.

### 4. Create your wallets (one time)
```
node server/setup.js
```
This creates 1 buyer wallet + 3 vendor wallets on Arc Testnet and prints
their IDs — paste those into `.env` where indicated.
(Make sure step 1's `node server/generateEntitySecret.js` ran successfully
first — wallet creation needs the entity secret to already be registered.)

### 5. Fund the buyer wallet
Go to https://faucet.circle.com/, select Arc Testnet, and send testnet USDC
to your buyer wallet's address (also printed by setup.js).

### 6. Find your USDC token ID
Circle assigns an internal `tokenId` for USDC on Arc Testnet. You can find
it via the Console UI (under your wallet's balances) or by calling
`client.listTokens()` — add it to `.env` as `CIRCLE_USDC_TOKEN_ID`.

### 7. Run it
```
npm start
```
Open http://localhost:3000 (or your Replit URL). Submit a procurement
request, watch the agent score real quotes, then hit "Settle Payment" to
fire a real testnet transaction.

## For the hackathon submission
- **Architecture diagram**: request → 3 simulated vendor quotes → agent
  scoring (`server/agent.js`) → Circle Wallets settlement (`server/payments.js`)
  → Arc Testnet.
- **Circle Product Feedback section**: fill this in based on what you hit
  while wiring up the entity secret / token ID steps — that friction is
  exactly what they want documented.
