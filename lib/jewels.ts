// Shawae's 3D pieces: every shape is built from maths, so there are no model files to load.
import * as T from "three";

export const TAU = Math.PI * 2;
type Point = (u: number, v: number, o: T.Vector3) => void;

// A photographer's light tent: soft boxes for the metal to reflect.
export function lightTent(renderer: T.WebGLRenderer, room = "#ecd6df", floor = "#5a1028") {
  const s = new T.Scene();
  s.add(new T.Mesh(new T.SphereGeometry(20, 48, 32), new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: { a: { value: new T.Color(room) }, b: { value: new T.Color(floor) } },
    vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec3 p;uniform vec3 a,b;void main(){float h=smoothstep(-.35,.3,p.y+.08*sin(p.x*5.));gl_FragColor=vec4(mix(b,a*.62,h),1.);}",
  })));
  const box = (w: number, h: number, x: number, y: number, z: number, c: string, k: number) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(9, 3, 0, 11, 2, "#fff", 9); box(2.4, 11, -11, 2, 5, "#fff", 7); box(1.2, 11, 11, 1, 6, "#ffd0e4", 7); box(6, 1.2, 3, 4, 12, "#fff", 5); box(14, 2.2, 0, -9, 5, "#ff8fbf", 1.8);
  box(3.2, 12, -6, 0, 11, "#1c0008", 1); box(2.4, 12, 7, 0, 9, "#1c0008", 1); box(12, 1.4, 0, 5.4, -11, "#1c0008", 1);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, 0.012).texture;
  g.dispose();
  free(s);
  return t;
}
export function free(root: T.Object3D) {
  root.traverse((o) => { if (o instanceof T.Mesh) { o.geometry.dispose(); for (const m of [o.material].flat() as T.Material[]) m.dispose(); } });
}

export const metal = {
  silver: () => new T.MeshStandardMaterial({ color: "#f3f1f4", metalness: 1, roughness: 0.07 }),
  gold: () => new T.MeshStandardMaterial({ color: "#f6c667", metalness: 1, roughness: 0.1 }),
  black: () => new T.MeshStandardMaterial({ color: "#4a4350", metalness: 1, roughness: 0.13 }),
};
export type Metal = keyof typeof metal;

function build(p: number[], ix: number[], uv?: number[]) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  if (uv) g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix); g.computeVertexNormals();
  return g;
}
// A closed tube-like surface from an equation.
export function loop(fn: Point, nu: number, nv: number) {
  const p: number[] = [], ix: number[] = [], v = new T.Vector3();
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    fn((i / nu) * TAU, (j / nv) * TAU, v); p.push(v.x, v.y, v.z);
    const b = (i + 1) % nu, d = (j + 1) % nv;
    ix.push(i * nv + j, b * nv + j, b * nv + d, i * nv + j, b * nv + d, i * nv + d);
  }
  return build(p, ix);
}
// A flat-sided band with soft edges, axis along Y, so words can run around the outside.
export const BAND = { r: 1, half: 0.27 };
export const band = () => loop((u, v, o) => {
  const c = Math.cos(v), s = Math.sin(v), pow = (x: number, e: number) => Math.sign(x) * Math.pow(Math.abs(x), e);
  const r = BAND.r - 0.065 + 0.065 * pow(c, 0.35);
  o.set(Math.cos(u) * r, BAND.half * pow(s, 0.45), -Math.sin(u) * r);
}, 200, 48);

const outlines = {
  heart: (a: number) => { const s = Math.sin(a); return [0.98 * Math.pow(Math.abs(s), 2.6) * Math.sign(s), (13 * Math.cos(a) - 3.9 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - 0.8 * Math.cos(4 * a)) / 16 + 0.08]; },
  star: (a: number) => { const r = 0.66 + 0.34 * Math.pow(0.5 + 0.5 * Math.cos(5 * a), 1.5) - 0.1 * Math.pow(0.5 - 0.5 * Math.cos(5 * a), 2); return [Math.sin(a) * r, Math.cos(a) * r]; },
  flower: (a: number) => { const r = 0.72 + 0.26 * Math.pow(Math.abs(Math.cos(2.5 * a)), 0.8); return [Math.sin(a) * r, Math.cos(a) * r]; },
  drop: (a: number) => [Math.sin(a) * Math.pow(Math.abs(Math.sin(a / 2)), 1.3) * 0.86, Math.cos(a) * 1.02],
  spark: (a: number) => { const c = Math.cos(a), s = Math.sin(a), r = 1 / Math.pow(Math.pow(Math.abs(c), 0.62) + Math.pow(Math.abs(s), 0.62), 1 / 0.62); return [s * r * 0.95, c * r * 1.15]; },
};
export type Shape = keyof typeof outlines;
const TOP: Record<Shape, number> = { heart: 0.6, star: 1.02, flower: 0.98, drop: 1.05, spark: 1.16 };
// Balloon metal: an outline, inflated.
function puff(out: (a: number) => number[], h: number, n = 140, m = 18) {
  const p = [0, 0, h], ix: number[] = [], R = 2 * m - 1;
  const ring = (k: number, s: number) => { const t = Math.sin(((k / m) * Math.PI) / 2), z = Math.cos(((k / m) * Math.PI) / 2); for (let i = 0; i < n; i++) { const [x, y] = out((i / n) * TAU); p.push(x * t, y * t, s * h * z); } };
  for (let k = 1; k <= m; k++) ring(k, 1);
  for (let k = m - 1; k >= 1; k--) ring(k, -1);
  p.push(0, 0, -h);
  const last = p.length / 3 - 1;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    ix.push(0, 1 + j, 1 + i);
    for (let r = 0; r < R - 1; r++) { const a = 1 + r * n; ix.push(a + i, a + n + j, a + n + i, a + i, a + j, a + n + j); }
    const a = 1 + (R - 1) * n; ix.push(a + i, a + j, last);
  }
  // Outlines run clockwise, so the faces are wound to look outwards.
  return build(p, ix);
}
// A pendant that hangs from the origin.
export function pendant(k: Shape, m: T.Material) {
  const g = new T.Group(), drop = TOP[k] + 0.26;
  const body = new T.Mesh(puff(outlines[k], k === "spark" ? 0.22 : 0.4), m);
  const bail = new T.Mesh(new T.TorusGeometry(0.17, 0.05, 14, 36), m);
  body.position.y = -drop; bail.position.y = TOP[k] + 0.08 - drop; bail.rotation.y = Math.PI / 2;
  g.add(body, bail);
  return g;
}
export function link(len: number, wid: number, t: number) {
  class Oval extends T.Curve<T.Vector3> {
    getPoint(u: number, o = new T.Vector3()) {
      const a = u * TAU, c = Math.cos(a), s = Math.sin(a);
      return o.set(Math.sign(c) * Math.pow(Math.abs(c), 0.8) * (wid / 2 - t * 0.2), Math.sign(s) * Math.pow(Math.abs(s), 0.8) * (len / 2 - t), 0);
    }
  }
  return new T.TubeGeometry(new Oval(), 48, t, 14, true);
}
export { T };
