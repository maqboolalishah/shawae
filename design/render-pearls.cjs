// Draws public/pearls.webp and public/pearls-phone.webp, the strand on the About page,
// and public/pearl-beads.webp, the loose pearls for "Say it in pearls" (one round, then a long one at 13 angles).
// node design/render-pearls.cjs <path to a playwright install>
const path = require("path"), fs = require("fs"), sharp = require("sharp"), { chromium } = require(process.argv[2] || "playwright");
const root = path.join(__dirname, ".."), base = "http://pearls.test/";
const draw = async ([W, H, half, drop, big, bend, loose]) => {
  const T = await import("three");
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setSize(W, H, false); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.2;
  // A dark studio: one wide softbox above, a thin strip each side, a faint floor.
  const room = new T.Scene(); room.background = new T.Color("#14171a");
  const lamp = (w, h, x, y, z, v) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(v, v, v * 1.02), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  lamp(9, 5, -3, 9, 5, 7); lamp(2, 9, 10, 1, 3, 2.6); lamp(2, 9, -10, -1, 1, 1.6); lamp(12, 6, 0, -9, 2, 0.35);
  const s = new T.Scene(); s.environment = new T.PMREMGenerator(r).fromScene(room, 0.03).texture;
  const cam = new T.OrthographicCamera(-W / 200, W / 200, H / 200, -H / 200, 0.1, 50); cam.position.z = 20;
  const key = new T.DirectionalLight("#ffffff", 0.9); key.position.set(-4, 7, 9); s.add(key);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const y = (x) => H / 200 + 0.6 - drop * (1 - Math.abs(x / half) ** bend), size = (x) => big * (1 - 0.42 * Math.abs(x / half));
  const ball = new T.SphereGeometry(1, 96, 64);
  const put = (x) => {
    const k = 0.93 + rnd() * 0.07, m = new T.Mesh(ball, new T.MeshPhysicalMaterial({ color: new T.Color(0.93 * k, 0.925 * k, 0.91 * k), metalness: 0.12, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.12, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessRange: [240, 380 + rnd() * 60] }));
    m.position.set(x, y(x), rnd() * 0.05); m.scale.setScalar(size(x)); m.scale.y *= 0.985 + rnd() * 0.02; s.add(m);
  };
  if (loose) {
    r.toneMappingExposure = 1.75; key.intensity = 1.5;
    for (let i = 0; i < 14; i++) {
      const m = new T.Mesh(ball, new T.MeshPhysicalMaterial({ color: "#f4f4f2", metalness: 0.08, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessRange: [240, 400] }));
      m.position.set((i - 6.5) * 2.24, 0, 0); m.scale.setScalar(0.48);
      if (i) { m.scale.set(1.04, 0.45, 0.45); m.rotation.z = -((i - 7) * Math.PI) / 18; }
      s.add(m);
    }
    r.render(s, cam);
    return r.domElement.toDataURL("image/png");
  }
  put(0);
  for (const side of [1, -1]) for (let x = 0; Math.abs(x) < half * 1.02;) {
    const a = x; do x += side * 0.002; while (Math.hypot(x - a, y(x) - y(a)) < (size(x) + size(a)) * 0.995 && Math.abs(x) < half * 1.1);
    put(x);
  }
  r.render(s, cam);
  return r.domElement.toDataURL("image/png");
};
(async () => {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] }), p = await b.newPage();
  p.on("pageerror", (e) => console.log(e.message));
  await p.route(base + "**", (r) => { const u = new URL(r.request().url()).pathname; return u === "/" ? r.fulfill({ contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>` }) : r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(path.join(root, "node_modules/three/build", path.basename(u))) }); });
  await p.goto(base);
  for (const [name, ...a] of [["pearls", 2400, 1350, 10.6, 12.1, 0.52, 2.5], ["pearls-phone", 1200, 1600, 5.55, 14.9, 0.44, 4], ["pearl-beads", 3136, 224, 0, 0, 0, 0, true]]) {
    const png = Buffer.from((await p.evaluate(draw, a)).split(",")[1], "base64");
    await sharp(png).webp({ quality: 84 }).toFile(path.join(root, `public/${name}.webp`));
  }
  await b.close();
})();
