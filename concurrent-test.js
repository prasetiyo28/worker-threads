// Script untuk menguji concurrency worker pool
// Kirim banyak request transfer secara paralel ke server

const axios = require('axios');

const CONCURRENCY = 20; // jumlah request paralel
const URL = 'http://localhost:1212/transfer';

function randomTxn() {
  return {
    amount: Math.floor(Math.random() * 100000) + 1,
    channel: ['ATM', 'MOBILE', 'WEB'][Math.floor(Math.random() * 3)],
    country: ['ID', 'SG', 'MY', 'US'][Math.floor(Math.random() * 4)],
    customerAgeDays: Math.floor(Math.random() * 3650),
    pastChargebacks: Math.floor(Math.random() * 5),
  };
}

async function runTest() {
  const promises = [];
  for (let i = 0; i < CONCURRENCY; i++) {
    promises.push(
      axios.post(URL, randomTxn())
        .then(res => ({ status: res.status, data: res.data }))
        .catch(err => ({ error: err.message, response: err.response && err.response.data }))
    );
  }
  const results = await Promise.all(promises);
  console.log('Results:', results);
}

runTest();
