const requestBtn = document.getElementById('requestBtn');
const settleBtn = document.getElementById('settleBtn');
const errorBox = document.getElementById('errorBox');

let lastWinner = null;

function showError(msg) {
  errorBox.innerHTML = `<div class="error">⚠ ${msg}</div>`;
}
function clearError() {
  errorBox.innerHTML = '';
}

function setStep(n) {
  document.querySelectorAll('.stepper .step').forEach((el) => {
    const step = Number(el.dataset.step);
    el.classList.remove('active', 'done');
    if (step < n) el.classList.add('done');
    else if (step === n) el.classList.add('active');
  });
  document.querySelectorAll('.stepper .line').forEach((el, i) => {
    el.classList.toggle('done', i + 1 < n);
  });
}

requestBtn.addEventListener('click', async () => {
  clearError();
  const itemName = document.getElementById('itemName').value.trim();
  const quantity = Number(document.getElementById('quantity').value);
  const unitBudget = Number(document.getElementById('unitBudget').value);
  const budgetRaw = document.getElementById('budget').value;
  const budget = budgetRaw ? Number(budgetRaw) : null;

  if (!itemName || !quantity || !unitBudget) {
    showError('Fill in item, quantity, and target unit price.');
    return;
  }

  requestBtn.disabled = true;
  requestBtn.innerHTML = '<span class="spinner"></span>Requesting quotes...';

  try {
    const res = await fetch('/api/procure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemName, quantity, unitBudget, budget }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');

    renderQuotes(data.quotes, data.winner);
    renderReasoning(data.reasoning, data.winner);
    lastWinner = data.winner;

    revealPanel('quotesPanel');
    revealPanel('reasoningPanel');
    document.getElementById('receiptPanel').style.display = 'none';
    setStep(3);
  } catch (err) {
    showError(err.message);
  } finally {
    requestBtn.disabled = false;
    requestBtn.textContent = 'Request Quotes & Decide';
  }
});

function revealPanel(id) {
  const el = document.getElementById(id);
  el.style.display = 'block';
  el.style.animation = 'none';
  // force reflow so the animation restarts each time the panel appears
  void el.offsetWidth;
  el.style.animation = null;
}

function renderQuotes(quotes, winner) {
  const body = document.getElementById('quotesBody');
  body.innerHTML = quotes.map((q) => `
    <tr class="${q.vendorId === winner.vendorId ? 'winner' : ''}">
      <td>${q.vendorName}</td>
      <td class="mono">$${q.unitPrice.toFixed(2)}</td>
      <td class="mono">$${q.totalPrice.toFixed(2)}</td>
      <td class="mono">${q.deliveryDays}d</td>
      <td class="mono">${Math.round(q.reliabilityScore * 100)}%</td>
      <td class="mono">${q.compositeScore}</td>
    </tr>
  `).join('');
}

function renderReasoning(text, winner) {
  document.getElementById('reasoningText').textContent = text;
  document.getElementById('winnerName').textContent = winner.vendorName;
  document.getElementById('winnerAmount').textContent = `$${winner.totalPrice.toFixed(2)} USDC`;
}

settleBtn.addEventListener('click', async () => {
  if (!lastWinner) return;
  clearError();
  settleBtn.disabled = true;
  settleBtn.innerHTML = '<span class="spinner"></span>Settling on Arc testnet...';
  setStep(4);

  try {
    const res = await fetch('/api/settle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vendorId: lastWinner.vendorId, amount: lastWinner.totalPrice }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Settlement failed');

    renderReceipt(data);
    revealPanel('receiptPanel');
  } catch (err) {
    showError(err.message);
  } finally {
    settleBtn.disabled = false;
    settleBtn.textContent = 'Settle Payment on Arc →';
  }
});

function renderReceipt(r) {
  document.getElementById('receiptBody').innerHTML = `
    <div class="row"><span class="label">Transaction ID</span><span>${r.transactionId}</span></div>
    <div class="row"><span class="label">Status</span><span class="status-${r.status}">${r.status}</span></div>
    <div class="row"><span class="label">Tx Hash</span><span>${r.txHash || 'pending...'}</span></div>
    <div class="row"><span class="label">Destination</span><span>${r.destinationAddress}</span></div>
    <div class="row"><span class="label">Amount</span><span>$${r.amount} USDC</span></div>
  `;
}
