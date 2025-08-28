const express = require('express');
const { WorkerPool } = require('./pool');

const app = express();
app.use(express.json());

const pool = new WorkerPool('./fraud-worker.js', 3);

async function scoreWithTimeout(txn, timeoutMs = 300) {
  return Promise.race([
    pool.runTask({ txn }),
    new Promise((resolve) =>
      setTimeout(() => resolve({ timeout: true }), timeoutMs)
    ),
  ]);
}

// Tambahkan log agar tahu request dan hasil risk dari worker/pool mana
app.post('/transfer', async (req, res) => {
  const txn = req.body;
  console.log(`[SERVER] Received transfer request:`, txn);
  if (!txn?.amount || txn.amount <= 0) {
    return res.status(400).json({ error: 'Invalid amount' });
  }

  const result = await scoreWithTimeout(txn, 300);
  console.log(`[SERVER] Risk result:`, result);
  if (result.timeout) {
    return res.status(202).json({
      status: 'PENDING_RISK',
      message: 'Transaction queued for risk review',
    });
  }

  const { risk } = result;
  if (risk >= 80) {
    return res.status(403).json({
      status: 'REJECTED',
      reason: 'High fraud risk',
      risk,
    });
  }

  return res.status(200).json({
    status: 'APPROVED',
    risk,
    message: 'Transfer accepted',
  });
});

// Endpoint untuk melihat statistik pemakaian worker pool
app.get('/pool-stats', (req, res) => {
  const stats = pool.getStats();
  res.json({ workers: stats });
});

app.listen(1212, () => {
  console.log('API running on http://localhost:1212');
});
