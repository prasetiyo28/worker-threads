const { Worker } = require('worker_threads');
const os = require('os');
const path = require('path');

// Tambahkan log dan comment agar tahu worker dan pool mana yang memproses
class WorkerPool {
  constructor(workerPath, size = Math.max(1, Math.min(os.cpus().length, 4))) {
    this.size = size;
    this.workers = [];
    this.next = 0;
    // Setiap worker diberi id unik agar bisa dilacak di log
    for (let i = 0; i < size; i++) {
      const worker = new Worker(path.resolve(workerPath));
      worker._id = i; // tambahkan id ke instance worker
      worker._taskCount = 0; // Tambahkan counter task
      this.workers.push(worker);
      console.log(`[POOL] Worker-${i} created`);
    }
  }

  runTask(payload) {
    return new Promise((resolve, reject) => {
      // Pilih worker berikutnya secara round-robin
      const worker = this.workers[this.next];
      const workerId = worker._id;
      worker._taskCount += 1; // Tambah counter setiap kali worker dipakai
      console.log(`[POOL] Assigning task to Worker-${workerId}`);
      this.next = (this.next + 1) % this.size;

      const onMessage = (msg) => {
        cleanup();
        console.log(`[POOL] Worker-${workerId} finished task, result:`, msg);
        resolve(msg);
      };
      const onError = (err) => {
        cleanup();
        console.log(`[POOL] Worker-${workerId} error:`, err);
        reject(err);
      };
      const onExit = (code) => {
        cleanup();
        console.log(`[POOL] Worker-${workerId} exited with code:`, code);
        reject(new Error(`Worker exited: ${code}`));
      };

      const cleanup = () => {
        worker.off('message', onMessage);
        worker.off('error', onError);
        worker.off('exit', onExit);
      };

      worker.once('message', onMessage);
      worker.once('error', onError);
      worker.once('exit', onExit);
      worker.postMessage(payload);
    });
  }

  // Method untuk mendapatkan statistik pemakaian worker
  getStats() {
    return this.workers.map(w => ({ id: w._id, taskCount: w._taskCount }));
  }
}

module.exports = { WorkerPool };
