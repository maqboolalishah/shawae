import { clamp, lerp, smooth } from "@/lib/motion";
import { FRAGMENT, VERTEX } from "./hero-shader";

// What the word wears. It lies in the plane z = 0 and is two units wide, one per half screen; the camera looks from +z.
type V3 = [number, number, number];
interface Link { c: V3; t: V3; n: V3; a: number; b: number; r: number; drop: number; tint: number }
interface Ring { c: V3; t: V3; n: V3; R: number; r: number; beads: number; tint: number; molten: number; rope: number }
interface Look { links: Link[]; rings: Ring[]; heart?: { c: V3; t: V3; n: V3; size: number } }

const TAU = Math.PI * 2, LINKS = 96, LOOSE = 3, RINGS = 6, STRIDE = 16, CAMERA = 3.4;
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const turn = (v: V3, x: number, y: number, z = 0): V3 => {
  const [a, b, c] = [v[0] * Math.cos(z) - v[1] * Math.sin(z), v[0] * Math.sin(z) + v[1] * Math.cos(z), v[2]];
  const d = b * Math.cos(x) - c * Math.sin(x), e = b * Math.sin(x) + c * Math.cos(x);
  return [a * Math.cos(y) + e * Math.sin(y), d, -a * Math.sin(y) + e * Math.cos(y)];
};
const luck = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// Points spaced evenly along a closed path, so links never bunch or stretch.
function even(path: (a: number) => V3) {
  const far = [0], N = 300;
  let last = path(0);
  for (let i = 1; i <= N; i++) { const p = path((i / N) * TAU); far.push(far[i - 1] + Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2])); last = p; }
  const long = far[N];
  return { long, at(s: number) { const w = (((s % 1) + 1) % 1) * long; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (far[m] <= w) lo = m; else hi = m; } return ((lo + (w - far[lo]) / (far[hi] - far[lo] || 1)) / N) * TAU; } };
}
// Links threaded along a path, each a quarter turn from the last, wire passing through wire. `out` is which way is outwards at a point.
function thread(path: (a: number) => V3, n: number, shift: number, wire: number, out: (c: V3) => V3): Link[] {
  const spaced = even(path), p = spaced.long / n, r = p * wire, a = p / 2 + r;
  return Array.from({ length: n }, (_, i) => {
    const s = (i + 0.5) / n + shift, c = path(spaced.at(s)), t = unit(add(path(spaced.at(s + 0.25 / n)), path(spaced.at(s - 0.25 / n)), -1));
    const side = unit(cross(t, out(c))), up = cross(side, t), q = Math.PI / 4 + (i % 2) * (Math.PI / 2);
    return { c, t, n: unit(add([side[0] * Math.cos(q), side[1] * Math.cos(q), side[2] * Math.cos(q)], up, Math.sin(q))), a, b: a * 0.66, r, drop: p * 0.4, tint: 0 };
  });
}
// The drops a ring breaks into, sitting where it pinches.
const beads = (rings: Ring[]): Link[] => rings.flatMap((g) => { const b = cross(g.n, g.t); return Array.from({ length: g.beads }, (_, i): Link => { const u = (i / g.beads) * TAU; return { c: add(add(g.c, g.t, Math.cos(u) * g.R), b, Math.sin(u) * g.R), t: g.t, n: g.n, a: 0, b: 0, r: g.r, drop: g.r * 1.08, tint: g.tint }; }); });
const ring = (c: V3, axis: V3, R: number, r: number, count: number, more: Partial<Ring> = {}): Ring => { const n = unit(axis), t = unit(cross([0, 1, 0], n)); return { c, n, t, R, r, beads: count, tint: 0, molten: 0, rope: 0, ...more }; };

// Where the page has drawn the word: the middle of each letter, and `s`, a little extra size on narrow screens.
interface Word { at: number[]; s: number }
// Which letter a point is at: 0 on the S, 1 on the h, and so on past both ends.
const letterAt = (x: number, at: number[]) => {
  const n = at.length - 1, i = clamp(at.findIndex((v) => v > x) === -1 ? n - 1 : at.findIndex((v) => v > x) - 1, 0, n - 1);
  return i + (x - at[i]) / (at[i + 1] - at[i]);
};

// The four pieces at time T, at the size they would be if the letters were wearing them.
const LOOKS: ((T: number, w: Word) => Look)[] = [
  // Rings: three letters wear one each, the way a finger does.
  (T, { at, s }) => {
    const axis = (i: number, y: number): V3 => { const a = y + 0.2 * Math.sin(T * 0.5 + i * 2); return [Math.cos(a), 0.12 * Math.sin(T * 0.6 + i), Math.sin(a)]; }, bob = (i: number) => 0.012 * Math.sin(T * 0.8 + i * 2);
    const rings = [
      ring([at[2] + 0.01, bob(0), 0], axis(0, 0.75), 0.222 * s, 0.021 * s, 26, { molten: 1 }),
      ring([at[0] + 0.075, 0.055 + bob(1), 0], axis(1, 0.6), 0.275 * s, 0.0135 * s, 30, { rope: 1 }),
      ring([at[4] + 0.01, bob(2), 0], axis(2, 0.62), 0.222 * s, 0.009 * s, 26, { rope: -3.2 }),
    ];
    return { rings, links: beads(rings) };
  },
  // Chains: one chain slithers through the word letter by letter, over the S, behind the h, over the a.
  (T, { at, s }) => {
    const path = (a: number): V3 => {
      const x = -1.25 + (2.5 * a) / TAU, q = letterAt(x, at) * Math.PI;
      return [x, 0.118 * s * Math.sin(q) + 0.02 * Math.sin(x * 7 - T * 1.7), 0.115 * s * Math.cos(q)];
    };
    return { rings: [], links: thread(path, s > 1.1 ? 54 : 78, T * 0.034, 0.19, () => [0, 0, 1]) };
  },
  // Couples: two rings through each other, one gold and one silver, on neighbouring letters.
  (T, { at, s }) => {
    const R = 0.23 * s, y = 0.3 * Math.sin(T * 0.5), a = 0.9, lift = 0.15 * R, d = 0.52 * R, mid = (at[2] + at[3]) / 2;
    const place = (k: number): V3 => add([mid, 0, 0], turn([k * d, -k * lift, 0], 0, y)), axis = (k: number): V3 => turn([Math.cos(a), 0.08 * k, -k * Math.sin(a)], 0, y);
    const rings = [ring(place(-1), axis(-1), R, 0.0205 * s, 28), ring(place(1), axis(1), R, 0.0205 * s, 28, { tint: 1 })];
    return { rings, links: beads(rings) };
  },
  // Pendants: a fine chain round the word's neck, and a small heart that swings at the front.
  (T, { at, s }) => {
    const swing = 0.12 * Math.sin(T * 1.3), yaw = 0.12 * Math.sin(T * 0.5), mid = (at[2] + at[3]) / 2;
    const path = (a: number): V3 => { const f = (1 + Math.cos(a)) / 2; return add([mid, 0, 0], turn([0.46 * Math.sin(a) * (1 - 0.2 * f), 0.13 - 0.29 * s * Math.pow(f, 1.6), 0.32 * Math.cos(a)], 0, yaw)); };
    const links = thread(path, s > 1.1 ? 66 : 92, 0, 0.18, (c) => [c[0] - mid, 0, c[2]]), low = path(0), size = 0.088 * s * s, down: V3 = [Math.sin(swing), -Math.cos(swing), 0];
    const face = turn([0, 0, 1], 0, 0.5 * Math.sin(T * 0.8)), up: V3 = [-down[0], -down[1], 0], n = unit(add(face, up, -(face[0] * up[0] + face[1] * up[1])));
    const p = links[0].r * 2.6;
    links.push({ c: add(low, down, p * 1.35), t: down, n: unit(cross(down, n)), a: p * 1.7, b: p * 1.1, r: p * 0.42, drop: p, tint: 0 });
    return { rings: [], links, heart: { c: add(low, down, p * 2.6 + size * 0.62), t: cross(up, n), n, size } };
  },
];

export interface Frame { from: number; to: number; t: number; T: number; melt: number; rx: number; ry: number; title: { top: number; stretch: number; shift: number } }

export class HeroMetal {
  private gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private u: Record<string, WebGLUniformLocation | null>;
  private data = new Float32Array((LINKS + LOOSE + RINGS + 1) * STRIDE);
  private store: WebGLBuffer;
  private meshes: { vao: WebGLVertexArrayObject; count: number }[];
  private word: WebGLTexture;
  private half = 1;
  private y = 0;
  private wears: Word = { at: [-0.75, -0.42, -0.08, 0.25, 0.52, 0.8], s: 1 };

  constructor(private cv: HTMLCanvasElement) {
    const gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
    if (!gl) throw new Error("no WebGL2");
    this.gl = gl;
    const prog = (this.prog = gl.createProgram());
    for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) { const sh = gl.createShader(type)!; gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "shader"); }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
    gl.useProgram(prog);
    this.u = Object.fromEntries(["K", "T", "H", "Y", "F", "W", "R", "M"].map((n) => [n, gl.getUniformLocation(prog, n)]));
    this.store = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.store);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    this.meshes = [this.mesh(40, 14, 0), this.mesh(576, 26, LINKS + LOOSE), this.mesh(120, 56, LINKS + LOOSE + RINGS)];
    this.word = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.word);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
    gl.enable(gl.DEPTH_TEST);
  }

  private mesh(nu: number, nv: number, first: number) {
    const gl = this.gl, at = new Float32Array((nu + 1) * (nv + 1) * 2), ix = new Uint16Array(nu * nv * 6);
    // Half a step round, so no point ever lands exactly on the heart's poles.
    for (let i = 0, o = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { at[o++] = (i / nu) * TAU; at[o++] = ((j + 0.5) / nv) * TAU; }
    for (let i = 0, o = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.set([a, b, b + 1, a, b + 1, a + 1], o); o += 6; }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, at, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.store);
    [3, 3, 3, 3, 4].forEach((n, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, n, gl.FLOAT, false, STRIDE * 4, first * STRIDE * 4 + i * 12); gl.vertexAttribDivisor(i + 1, 1); });
    gl.bindVertexArray(null);
    return { vao, count: ix.length };
  }

  // Fits the canvas and takes a picture of the word exactly where the page has drawn it.
  fit(title: HTMLElement, sharp: number) {
    const cv = this.cv, w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    this.sharpen(sharp);
    this.half = h / w;
    const gl = this.gl, box = cv.getBoundingClientRect(), css = getComputedStyle(title), pic = document.createElement("canvas"), z = Math.min(devicePixelRatio, 1800 / w, 2), k = pic.getContext("2d")!;
    pic.width = w * z; pic.height = h * z; k.scale(z, z);
    k.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`; k.textBaseline = "alphabetic";
    const text = title.firstChild as Text, range = document.createRange(), rise = k.measureText("S");
    let line = 0;
    const at: number[] = [];
    for (let i = 0; i < text.length; i++) {
      range.setStart(text, i); range.setEnd(text, i + 1);
      const r = range.getBoundingClientRect(), up = rise.fontBoundingBoxAscent, down = rise.fontBoundingBoxDescent;
      line = r.top - box.top + (r.height - up - down) / 2 + up;
      k.fillText(text.data[i], r.left - box.left, line);
      at.push(((r.left + r.width / 2 - box.left) / w) * 2 - 1);
    }
    this.wears = { at, s: w < 700 ? 1.18 : 1 };
    this.y = 1 - ((line - parseFloat(css.fontSize) * 0.27) / h) * 2;
    gl.bindTexture(gl.TEXTURE_2D, this.word);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D);
  }
  sharpen(q: number) { const d = Math.min(devicePixelRatio, 2) * q; this.cv.width = Math.round(this.cv.clientWidth * d); this.cv.height = Math.round(this.cv.clientHeight * d); }

  private put(i: number, c: V3, t: V3, n: V3, ...rest: number[]) { this.data.set([...c, ...t, ...n, ...rest], i * STRIDE); }

  draw(f: Frame) {
    const gl = this.gl, { t, T, melt } = f, done = t >= 1;
    const B = LOOKS[f.to](T, this.wears), A = done ? B : f.from < 0 ? null : LOOKS[f.from](T, this.wears);
    this.data.fill(0);
    const spin = (v: V3) => turn(v, f.rx, f.ry);
    // Scrolling melts it: links close into drops, rings pinch apart, and it all falls.
    const soft = smooth(0, 0.3, melt), fall = (i: number) => 9 * Math.max(0, melt - 0.12 - 0.26 * luck(i, 5)) ** 2;
    const pose = (L: Look | null, i: number): Link => L?.links.length ? L.links[i % L.links.length] : { c: [(luck(i, 1) - 0.5) * 2.2, (luck(i, 2) - 0.5) * 0.7, (luck(i, 3) - 0.5) * 0.9], t: [1, 0, 0], n: [0, 0, 1], a: 0, b: 0, r: 0, drop: 0.004, tint: 0 };
    const total = done ? B.links.length : LINKS;
    for (let i = 0; i < total; i++) {
      const b = pose(B, i), a = done ? b : pose(A, i);
      const p = done ? 1 : smooth(0, 1, (t - 0.16 - 0.22 * luck(i, 4)) / 0.44);
      const open = (p < 0.5 ? 1 - smooth(0, 0.24, t) : smooth(0.76, 1, t)) * (1 - soft), near = p < 0.5 ? a : b;
      // A ring's drops only show once it has broken up. Spares hide inside their twin until they are needed.
      const solid = Math.max(open, 0), hidden = near.a === 0 && !(done && melt > 0) ? (p < 0.5 ? smooth(0.03, 0.2, t) : 1 - smooth(0.8, 0.98, t)) : near.a === 0 ? smooth(0.04, 0.25, melt) : 1;
      const spare = (L: Look | null, k: number) => L && i >= L.links.length ? k : 1;
      const away = p < 0.5 ? spare(A, smooth(0, 0.2, t)) : spare(B, 1 - smooth(0.8, 1, t));
      const r = lerp(lerp(a.drop, b.drop, p), near.r, near.a === 0 ? 0 : solid) * hidden * away;
      if (r < 1e-5) continue;
      const w = Math.sin(p * Math.PI) * (done ? 0 : 1), c: V3 = [lerp(a.c[0], b.c[0], p) + w * 0.12 * (luck(i, 6) - 0.5), lerp(a.c[1], b.c[1], p) + w * 0.26 * (luck(i, 7) - 0.5), lerp(a.c[2], b.c[2], p) + w * 0.25 * (luck(i, 8) - 0.3)];
      const at = spin(c); at[1] -= fall(i);
      this.put(i, at, spin(near.t), spin(near.n), near.a, near.b, r, near.a === 0 ? 0 : open, lerp(a.tint, b.tint, p), 1 - open, 0);
    }
    for (let i = 0; i < LOOSE; i++) { const s = 0.55 * T + i * 2.1; this.put(LINKS + i, spin([(0.72 + 0.1 * i) * Math.sin(s * 0.62), 0.3 * Math.sin(s * 0.83 + i), 0.55 * Math.cos(s * 0.62)]).map((v, j) => v - (j === 1 ? fall(i + 99) : 0)) as V3, [1, 0, 0], [0, 0, 1], 0, 0, (0.009 + 0.004 * i) * (f.from < 0 ? t : 1), 0, 0, 1, 0); }
    // Rings: whole, then pinched into beads, then gone.
    let slot = LINKS + LOOSE;
    const rings = (L: Look | null, pinch: number) => { const q = Math.max(pinch, smooth(0, 0.24, melt)); if (L && q < 0.99) for (const g of L.rings) this.put(slot++, spin(g.c), spin(g.t), spin(g.n), g.R, g.beads, g.r, q, g.tint, g.molten, g.rope); };
    if (!done) rings(A, smooth(0, 0.2, t));
    rings(B, done ? 0 : 1 - smooth(0.8, 1, t));
    const heart = LINKS + LOOSE + RINGS, grown = (B.heart ? smooth(0.7, 1, t) : 0), left = !done && A?.heart ? 1 - smooth(0, 0.3, t) : 0, h = left > 0 ? A!.heart : B.heart, g = Math.max(grown, left);
    if (h && g > 0.001) { const c = spin(h.c); c[1] -= fall(3); this.put(heart, c, spin(h.t), spin(h.n), h.size * Math.cbrt(g), 0.62, 0, smooth(0.35, 1, g) * (1 - soft), 0, 0, 0); }

    gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.store); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data);
    const u = this.u;
    gl.uniform1f(u.T, T); gl.uniform1f(u.H, this.half); gl.uniform1f(u.Y, this.y); gl.uniform1f(u.F, CAMERA);
    gl.uniform2f(u.R, this.cv.width, this.cv.height); gl.uniform3f(u.M, f.title.top, f.title.stretch, f.title.shift);
    [LINKS + LOOSE, slot - LINKS - LOOSE, g > 0.001 ? 1 : 0].forEach((n, i) => { if (!n) return; gl.uniform1i(u.K, i); gl.bindVertexArray(this.meshes[i].vao); gl.drawElementsInstanced(gl.TRIANGLES, this.meshes[i].count, gl.UNSIGNED_SHORT, 0, n); });
    gl.bindVertexArray(null);
  }
  end() { this.gl.deleteProgram(this.prog); }
}
