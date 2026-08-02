// There are no real third-party vendor APIs to call for a hackathon demo,
// so this simulates 3 vendors quoting on a procurement request. The
// randomness is seeded off the request so quotes are believable and vary
// run to run — this is the one deliberately-simulated piece of the system.
// Everything downstream (scoring, decision, payment) operates on whatever
// numbers come out of here exactly as if they came from real vendor APIs.

const VENDOR_PROFILES = [
  { id: 'vendor-a', name: 'Vendor A — Atlas Supply', basePriceFactor: 1.0, reliability: 0.92, baseDeliveryDays: 5 },
  { id: 'vendor-b', name: 'Vendor B — Nomad Trading Co.', basePriceFactor: 0.9, reliability: 0.78, baseDeliveryDays: 9 },
  { id: 'vendor-c', name: 'Vendor C — Horizon Partners', basePriceFactor: 1.08, reliability: 0.97, baseDeliveryDays: 3 },
];

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function getQuotes({ itemName, quantity, unitBudget }) {
  return VENDOR_PROFILES.map((v) => {
    const priceJitter = randRange(0.92, 1.08);
    const unitPrice = +(unitBudget * v.basePriceFactor * priceJitter).toFixed(2);
    const totalPrice = +(unitPrice * quantity).toFixed(2);
    const deliveryDays = Math.max(1, Math.round(v.baseDeliveryDays * randRange(0.85, 1.2)));
    const reliabilityScore = Math.min(1, Math.max(0, v.reliability + randRange(-0.05, 0.05)));

    return {
      vendorId: v.id,
      vendorName: v.name,
      itemName,
      quantity,
      unitPrice,
      totalPrice,
      deliveryDays,
      reliabilityScore: +reliabilityScore.toFixed(2),
    };
  });
}

module.exports = { getQuotes, VENDOR_PROFILES };
