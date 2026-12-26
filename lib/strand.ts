import { clamp } from "./motion";
import { SEED, spell, type Bead } from "./morse";

const CELL = 224, ROUND = 96; // the bead sheet: cell size, and how wide a round pearl is drawn in it
interface Joint { x: number; y: number; px: number; py: number }
type Strung = Bead & { born: number; landed: boolean };

// A strand of pearls hung between two points. Real thread: every bead pulls on the next.
export class Strand {
  private joints: Joint[] = [];
  private beads: Strung[] = [];
  private unit = 1;
  private w = 0;
  private sag = 0;
  private inset = 0;
  private top = 0;
  private max = 40;
  private word = "";
  moving = true;

  // `sag` is how low it hangs, `inset` and `top` where its two ends are fixed.
  size(w: number, sag: number, max: number, inset = -0.02 * w, top = -12) { this.w = w; this.sag = sag; this.max = max; this.inset = inset; this.top = top; this.joints = []; this.string(this.word); }

  // Threads a new word. Pearls already on the strand stay; new ones drop in after `now`, one by one.
  string(word: string, now = 0, gap = 0) {
    this.word = word;
    if (!this.w) return;
    const { inset, top } = this, span = this.w - 2 * inset, rest = (t: number) => ({ x: inset + span * t, y: top + 4 * (this.sag - top) * t * (1 - t) });
    let long = 0;
    for (let i = 0; i < 200; i++) { const p = rest(i / 200), q = rest((i + 1) / 200); long += Math.hypot(q.x - p.x, q.y - p.y); }
    const said = spell(word), units = said.reduce((n, b) => n + b.len, 0);
    this.unit = Math.min(this.max, (long * 0.88) / Math.max(1, units));
    const side = Math.max(1, Math.round((long / this.unit - units) / 2 / SEED)), pad = (n: string) => Array.from({ length: side }, (_, i): Bead => ({ kind: "seed", len: (long / this.unit - units) / 2 / side, key: `${n}${i}` }));
    const old = new Map(this.beads.map((b) => [b.key, b]));
    let late = 0;
    this.beads = [...pad("<"), ...said, ...pad(">")].map((b) => {
      const was = old.get(b.key);
      if (b.kind === "seed") return { ...b, born: 0, landed: true };
      return was ? { ...b, born: was.born, landed: was.landed } : { ...b, born: now + gap * late++, landed: !gap };
    });
    // Lay the new joints along the curve the strand already has.
    const from = this.joints.length ? this.joints : Array.from({ length: 101 }, (_, i) => { const p = rest(i / 100); return { ...p, px: p.x, py: p.y }; });
    const far = [0];
    for (let i = 1; i < from.length; i++) far.push(far[i - 1] + Math.hypot(from[i].x - from[i - 1].x, from[i].y - from[i - 1].y));
    let run = 0, k = 0;
    const total = this.beads.reduce((n, b) => n + b.len, 0), last = far[far.length - 1];
    this.joints = [0, ...this.beads.map((b) => (run += b.len))].map((d) => {
      const want = (d / total) * last;
      while (k < far.length - 2 && far[k + 1] < want) k++;
      const t = clamp((want - far[k]) / (far[k + 1] - far[k] || 1)), p = from[k], q = from[k + 1], x = p.x + (q.x - p.x) * t, y = p.y + (q.y - p.y) * t;
      return { x, y, px: x, py: y };
    });
    this.moving = true;
  }

  push(x: number, y: number, dx: number, dy: number, reach: number) {
    for (const j of this.joints) { const k = 1 - Math.hypot(j.x - x, j.y - y) / reach; if (k > 0) { j.px -= clamp(dx, -14, 14) * k * 0.5; j.py -= clamp(dy, -14, 14) * k * 0.5; this.moving = true; } }
  }

  // One sixtieth of a second.
  step(now: number) {
    const J = this.joints, n = J.length - 1;
    let busy = false, top = 0;
    this.beads.forEach((b, i) => {
      if (b.landed) return;
      busy = true;
      if (now - b.born > DROP) { b.landed = true; for (const j of [J[i], J[i + 1]]) j.py -= b.kind === "dash" ? 3.4 : 2.2; }
    });
    for (let i = 1; i < n; i++) { const j = J[i], vx = (j.x - j.px) * 0.982, vy = (j.y - j.py) * 0.982; j.px = j.x; j.py = j.y; j.x += vx; j.y += vy + 0.36; }
    for (let r = 0; r < 50; r++) for (let q = 0; q < n; q++) {
      const i = r % 2 ? n - 1 - q : q, p = J[i], s = J[i + 1], dx = s.x - p.x, dy = s.y - p.y, d = Math.hypot(dx, dy) || 1, k = (d - this.beads[i].len * this.unit) / d;
      const pull = i === 0 ? 0 : i === n - 1 ? 1 : 0.5;
      p.x += dx * k * pull; p.y += dy * k * pull; s.x -= dx * k * (1 - pull); s.y -= dy * k * (1 - pull);
    }
    for (const j of J) top = Math.max(top, Math.abs(j.x - j.px) + Math.abs(j.y - j.py));
    this.moving = busy || top > 0.06;
  }
  settle() { for (const b of this.beads) b.landed = true; for (let i = 0; i < 900 && (i < 30 || this.moving); i++) this.step(1e12); }

  draw(k: CanvasRenderingContext2D, sheet: CanvasImageSource, now: number) {
    const J = this.joints, zoom = this.unit / ROUND, big = CELL * zoom;
    k.beginPath(); J.forEach((j, i) => (i ? k.lineTo(j.x, j.y) : k.moveTo(j.x, j.y)));
    k.strokeStyle = "rgb(197 142 44 / 0.9)"; k.lineWidth = 1; k.stroke();
    // Each pearl's soft shadow on the cloth, all of them first so none falls on a neighbour.
    this.beads.forEach((b, i) => {
      const t = b.landed ? 1 : clamp((now - b.born) / DROP), p = J[i], q = J[i + 1], d = this.unit * (b.kind === "seed" ? SEED : 1);
      if (!t) return;
      k.save(); k.globalAlpha = 0.5 * t * t; k.translate((p.x + q.x) / 2 + d * 0.16, (p.y + q.y) / 2 + d * 0.3); k.rotate(Math.atan2(q.y - p.y, q.x - p.x)); k.scale(d * (b.kind === "dash" ? 1.32 : 0.72), d * 0.7);
      k.drawImage(shade(), -1, -1, 2, 2); k.restore();
    });
    this.beads.forEach((b, i) => {
      const t = b.landed ? 1 : clamp((now - b.born) / DROP);
      if (!t) return;
      const p = J[i], q = J[i + 1], x = (p.x + q.x) / 2, y = (p.y + q.y) / 2 - (1 - t * t) * 110;
      k.globalAlpha = Math.min(1, t * 2.5);
      if (b.kind !== "dash") { const s = b.kind === "seed" ? big * SEED : big; k.drawImage(sheet, 0, 0, CELL, CELL, x - s / 2, y - s / 2, s, s); return; }
      // Long pearls are drawn at every ten degrees, so the light stays above them; turn only the difference.
      const a = Math.atan2(q.y - p.y, q.x - p.x), c = clamp(Math.round((a * 18) / Math.PI), -6, 6);
      k.save(); k.translate(x, y); k.rotate(a - (c * Math.PI) / 18); k.drawImage(sheet, (c + 7) * CELL, 0, CELL, CELL, -big / 2, -big / 2, big, big); k.restore();
    });
    k.globalAlpha = 1;
  }
}
const DROP = 380;
let dark: HTMLCanvasElement | null = null;
// One soft round shadow, drawn once and reused for every pearl.
function shade() {
  if (dark) return dark;
  dark = document.createElement("canvas"); dark.width = dark.height = 64;
  const k = dark.getContext("2d")!, g = k.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgb(20 8 36 / 0.85)"); g.addColorStop(0.55, "rgb(20 8 36 / 0.5)"); g.addColorStop(1, "rgb(20 8 36 / 0)");
  k.fillStyle = g; k.fillRect(0, 0, 64, 64);
  return dark;
}
