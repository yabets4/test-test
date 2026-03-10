// Simple Monte Carlo utilities for browser-only simulations
export function randn_bm() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export function sampleNormal(mean = 0, std = 1) {
  return mean + randn_bm() * std;
}

export function runMonteCarlo({
  simulations = 1000,
  costMean = 100000,
  costStd = 20000,
  revenueMean = 150000,
  revenueStd = 30000,
  fixedCost = 20000,
}) {
  const samples = new Array(simulations);
  let sum = 0;
  for (let i = 0; i < simulations; i++) {
    const cost = sampleNormal(costMean, costStd);
    const revenue = sampleNormal(revenueMean, revenueStd);
    const profit = revenue - cost - fixedCost;
    samples[i] = profit;
    sum += profit;
  }
  const mean = sum / simulations;
  let variance = 0;
  for (let i = 0; i < simulations; i++) {
    const d = samples[i] - mean;
    variance += d * d;
  }
  variance = variance / simulations;
  const std = Math.sqrt(variance);

  // percentiles
  const sorted = samples.slice().sort((a, b) => a - b);
  const percentile = (p) => {
    const idx = Math.floor((p / 100) * (sorted.length - 1));
    return sorted[Math.max(0, Math.min(sorted.length - 1, idx))];
  };

  const probProfit = sorted.filter((s) => s > 0).length / simulations;

  return {
    samples,
    mean,
    std,
    median: percentile(50),
    p10: percentile(10),
    p90: percentile(90),
    probProfit,
  };
}
