import { clamp } from "./motion";

// The shape of poured liquid: some drips run ahead of the others, but every one lands by p = 1.
const lag = (i: number) => 0.5 + 0.5 * Math.sin(i * 2.4 + 0.6);
const edge = (p: number, h: number, n: number, spread: number) => Array.from({ length: n + 1 }, (_, i) => { const t = clamp(p * (1 + spread) - lag(i) * spread); return +(t * t * (3 - 2 * t) * h).toFixed(2); });
// The area between two edges, as an SVG path in a w by h box.
export function pour(top: number, bottom: number, w = 100, h = 100) {
  // Narrow screens get fewer, shorter drips, or they turn into spikes.
  const tall = h > w * 1.2, N = tall ? 5 : 9, spread = tall ? 0.3 : 0.55;
  const a = edge(top, h, N, spread), b = edge(bottom, h, N, spread), s = w / N, c = s / 2;
  let d = `M0 ${a[0]}`;
  for (let i = 0; i < N; i++) d += `C${i * s + c} ${a[i]} ${(i + 1) * s - c} ${a[i + 1]} ${(i + 1) * s} ${a[i + 1]}`;
  d += `L${w} ${b[N]}`;
  for (let i = N; i > 0; i--) d += `C${i * s - c} ${b[i]} ${(i - 1) * s + c} ${b[i - 1]} ${(i - 1) * s} ${b[i - 1]}`;
  return `${d}Z`;
}
