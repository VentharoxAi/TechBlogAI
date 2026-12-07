const { performance } = require('perf_hooks');

const size = 100_000_000; // 10 crore calculations
let totalSum = 0;

console.log("Sequential calculation have started.");
const start = performance.now();

for (let i = 0; i < size; i++) {
    // Heavy math task
    totalSum += Math.sin(1.5) * Math.cos(1.5);
}

const end = performance.now();
console.log(`--- Result ---`);
console.log(`Sequential Time: ${(end - start) / 1000} seconds`);
console.log(`Total Sum: ${totalSum}`);