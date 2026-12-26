// Draws public/satin.webp, the folded violet cloth behind "Say it in pearls". node design/render-satin.cjs
const path = require("path"), sharp = require("sharp");
const W = 1200, H = 1500, seed = 11;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + seed) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
// Long soft folds falling from top right to bottom left, each bent by slow noise so none repeat.
const height = (x, y) => {
  const bend = noise(x * 1.5 + 3, y * 1.1) * 2.2 + noise(x * 3 + 9, y * 2.2 + 4) * 0.55, d = x * 0.86 + y * 0.5;
  const a = Math.sin(d * 7.2 + bend * 2.6), b = Math.sin(d * 13 - bend * 3.1 + 1.7);
  return 0.085 * (1 - Math.abs(a) ** 1.6) + 0.02 * b * noise(x * 2, y * 2) + 0.035 * noise(x * 2.3, y * 1.7);
};
const RAMP = [[28, 14, 48], [66, 42, 104], [112, 86, 156], [160, 136, 196], [222, 208, 238]];
const px = Buffer.alloc(W * H * 3), e = 1 / 700, L = [-0.42, -0.6, 0.68], hx = -0.23, hy = -0.33, hz = 0.916;
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x = i / W, y = j / W, h = height(x, y), nx = -(height(x + e, y) - h) / e, ny = -(height(x, y + e) - h) / e, l = Math.hypot(nx, ny, 1);
  const d = Math.max(0, (nx * L[0] + ny * L[1] + L[2]) / l), s = Math.max(0, (nx * hx + ny * hy + hz) / l);
  const v = Math.max(0, Math.min(1, 0.1 + 0.62 * d ** 1.6 + 0.5 * s ** 22 - 0.1 * y)) + (hash(i, j) - 0.5) * 0.012;
  // Deep plum in the folds, violet on the cloth, pale lilac where the light lands.
  const at = Math.max(0, Math.min(0.999, v)) * (RAMP.length - 1), a = RAMP[Math.floor(at)], b = RAMP[Math.floor(at) + 1], m = at - Math.floor(at);
  for (let k = 0; k < 3; k++) px[(j * W + i) * 3 + k] = a[k] + (b[k] - a[k]) * m;
}
sharp(px, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 82 }).toFile(path.join(__dirname, "../public/satin.webp"));
