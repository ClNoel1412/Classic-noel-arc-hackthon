require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { getQuotes } = require('./vendors');
const { evaluateQuotes, DEFAULT_WEIGHTS } = require('./agent');
const { payVendor } = require('./payments');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(require('path').join(__dirname, '..', 'public')));

// Step 1+2+3: submit a procurement request, get quotes, agent decides.
// Does NOT pay yet — returns the decision so the UI can show it before
// committing funds (mirrors a real approval-before-settlement flow).
app.post('/api/procure', (req, res) => {
  try {
    const { itemName, quantity, unitBudget, budget, weights } = req.body;
    if (!itemName || !quantity || !unitBudget) {
      return res.status(400).json({ error: 'itemName, quantity, unitBudget are required' });
    }

    const quotes = getQuotes({ itemName, quantity, unitBudget });
    const { ranked, winner, reasoning } = evaluateQuotes(
      quotes,
      weights || DEFAULT_WEIGHTS,
      budget || null
    );

    res.json({ quotes: ranked, winner, reasoning });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Step 4: actually settle payment on Arc testnet via Circle, real tx.
app.post('/api/settle', async (req, res) => {
  try {
    const { vendorId, amount } = req.body;
    if (!vendorId || !amount) {
      return res.status(400).json({ error: 'vendorId and amount are required' });
    }
    const receipt = await payVendor({ vendorId, amount });
    res.json(receipt);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Agentic procurement server running on port ${PORT}`));
