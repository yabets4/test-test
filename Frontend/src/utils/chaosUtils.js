export function logisticMapSequence(r = 3.9, length = 30, x0 = Math.random()) {
  const out = new Array(length);
  let x = x0;
  for (let i = 0; i < length; i++) {
    x = r * x * (1 - x);
    out[i] = x;
  }
  return out;
}

export function percentile(arr = [], p = 50) {
  if (!arr.length) return 0;
  const sorted = arr.slice().sort((a, b) => a - b);
  const idx = Math.floor((p / 100) * (sorted.length - 1));
  return sorted[idx];
}
