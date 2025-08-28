# 🏦 Node.js Worker Threads Bank Example

Contoh implementasi **Worker Threads** di Node.js dengan analogi sistem bank.

## 📌 Fitur
- API `/transfer` dengan Express.js
- Hitung **fraud risk scoring** secara paralel menggunakan Worker Threads
- Worker pool sederhana untuk membagi task ke beberapa thread

## 📂 Struktur Project
```
.
├── pool.js          # Worker pool manager
├── fraud-worker.js  # Worker thread untuk menghitung risk
├── server.js        # Express API server
├── README.md
└── postman_collection.json
```

## 🚀 Cara Menjalankan
1. Install dependency:
   ```bash
   npm init -y
   npm install express
   ```
2. Jalankan server:
   ```bash
   node server.js
   ```
3. Test dengan Postman / curl:
   ```bash
   curl -X POST http://localhost:3000/transfer      -H "Content-Type: application/json"      -d '{"amount":1500000,"channel":"MOBILE","country":"ID","customerAgeDays":400,"pastChargebacks":0}'
   ```

## 📊 Hasil
- Jika **risk < 80** → `APPROVED`
- Jika **risk >= 80** → `REJECTED`
- Jika worker lama menghitung (>300ms) → `PENDING_RISK`
