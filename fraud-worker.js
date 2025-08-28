const { parentPort } = require('worker_threads');
const crypto = require('crypto');

function heavyRiskScore(features) {
  let score = 0;
  for (let i = 0; i < 2e7; i++) {
    score = (score + i * 13) % 1000003;
  }
  const digest = crypto
    .createHash('sha256')
    .update(JSON.stringify(features) + score)
    .digest('hex');
  const final = parseInt(digest.slice(0, 8), 16) % 101;
  return final;
}

parentPort.on('message', async ({ txn }) => {
  const features = {
    amount: txn.amount,
    channel: txn.channel,
    country: txn.country,
    customerAgeDays: txn.customerAgeDays,
    pastChargebacks: txn.pastChargebacks,
  };
  // Tambahkan delay simulasi proses worker
  await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300)); // delay 200-500ms
  const risk = heavyRiskScore(features);
  parentPort.postMessage({ risk });
});
