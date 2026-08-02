// The agent's decision logic. Weighted scoring across price, delivery speed,
// and reliability — genuinely computed from whatever quotes it receives,
// not a hardcoded winner. Weights are configurable so the agent's
// "priorities" can be explained and tuned live in the demo.

const DEFAULT_WEIGHTS = {
  price: 0.5,
  delivery: 0.25,
  reliability: 0.25,
};

function normalize(values, higherIsBetter) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (max === min) return values.map(() => 1);
  return values.map((v) =>
    higherIsBetter ? (v - min) / (max - min) : (max - v) / (max - min)
  );
}

function evaluateQuotes(quotes, weights = DEFAULT_WEIGHTS, budget = null) {
  const eligible = budget ? quotes.filter((q) => q.totalPrice <= budget) : quotes;
  const pool = eligible.length > 0 ? eligible : quotes; // fall back if all over budget

  const priceScores = normalize(pool.map((q) => q.totalPrice), false);
  const deliveryScores = normalize(pool.map((q) => q.deliveryDays), false);
  const reliabilityScores = normalize(pool.map((q) => q.reliabilityScore), true);

  const scored = pool.map((q, i) => {
    const composite =
      priceScores[i] * weights.price +
      deliveryScores[i] * weights.delivery +
      reliabilityScores[i] * weights.reliability;

    return {
      ...q,
      scoreBreakdown: {
        price: +priceScores[i].toFixed(3),
        delivery: +deliveryScores[i].toFixed(3),
        reliability: +reliabilityScores[i].toFixed(3),
      },
      compositeScore: +composite.toFixed(4),
      overBudget: budget ? q.totalPrice > budget : false,
    };
  });

  scored.sort((a, b) => b.compositeScore - a.compositeScore);

  const winner = scored[0];
  const reasoning = buildReasoning(scored, winner, weights, budget);

  return { ranked: scored, winner, reasoning };
}

function buildReasoning(scored, winner, weights, budget) {
  const lines = [];
  lines.push(
    `Evaluated ${scored.length} vendor quote(s) using weights: ` +
      `price ${Math.round(weights.price * 100)}%, ` +
      `delivery ${Math.round(weights.delivery * 100)}%, ` +
      `reliability ${Math.round(weights.reliability * 100)}%.`
  );
  if (budget) {
    const overBudgetCount = scored.filter((q) => q.overBudget).length;
    if (overBudgetCount > 0) {
      lines.push(`${overBudgetCount} quote(s) exceeded the $${budget} budget and were deprioritized.`);
    }
  }
  lines.push(
    `Selected ${winner.vendorName}: $${winner.totalPrice} total, ` +
      `${winner.deliveryDays}-day delivery, ` +
      `${Math.round(winner.reliabilityScore * 100)}% reliability score ` +
      `(composite score ${winner.compositeScore}).`
  );
  const runnerUp = scored[1];
  if (runnerUp) {
    lines.push(
      `Runner-up was ${runnerUp.vendorName} (composite ${runnerUp.compositeScore}) — ` +
        `lost primarily on ${weakestFactor(runnerUp)}.`
    );
  }
  return lines.join(' ');
}

function weakestFactor(q) {
  const entries = Object.entries(q.scoreBreakdown);
  entries.sort((a, b) => a[1] - b[1]);
  return entries[0][0];
}

module.exports = { evaluateQuotes, DEFAULT_WEIGHTS };
