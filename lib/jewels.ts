// Shawae's 3D pieces: every shape is built from maths, so there are no model files to load.
import * as T from "three";

export const TAU = Math.PI * 2;
type Point = (u: number, v: number, o: T.Vector3) => void;

// A photographer's light tent: soft boxes for the metal to reflect.
export function lightTent(renderer: T.WebGLRenderer, room = "#e4e8e9", floor = "#4c5256") {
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
  box(9, 3, 0, 11, 2, "#fff", 9); box(2.4, 11, -11, 2, 5, "#fff", 7); box(1.2, 11, 11, 1, 6, "#fff", 7); box(6, 1.2, 3, 4, 12, "#fff", 5); box(14, 2.2, 0, -9, 5, "#dfe5e7", 1.8);
  box(3.2, 12, -6, 0, 11, "#0c0e10", 1); box(2.4, 12, 7, 0, 9, "#0c0e10", 1); box(12, 1.4, 0, 5.4, -11, "#0c0e10", 1);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, 0.012).texture;
  g.dispose();
  free(s);
  return t;
}
export function free(root: T.Object3D) {
  root.traverse((o) => { if (o instanceof T.Mesh) { o.geometry.dispose(); for (const m of [o.material].flat() as T.Material[]) m.dispose(); } });
}

export const metal = {
  silver: () => new T.MeshStandardMaterial({ color: "#f2f3f4", metalness: 1, roughness: 0.07 }),
  gold: () => new T.MeshStandardMaterial({ color: "#f6c667", metalness: 1, roughness: 0.1 }),
  black: () => new T.MeshStandardMaterial({ color: "#3c4146", metalness: 1, roughness: 0.13 }),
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

export { T };
