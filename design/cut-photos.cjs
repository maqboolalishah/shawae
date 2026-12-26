// Cuts the sample photos to the shop's 4:5 shape. node design/cut-photos.cjs <folder of originals named as on Burst>
// Each row: file to write, original, where to centre (0 to 1), how much to zoom, "marble" to warm the cool white stone.
const path = require("path"), sharp = require("sharp");
const from = process.argv[2], to = path.join(__dirname, "../public/photos"), W = 1200, H = 1500, m = "marble";
const rows = [
  ["street-band-1", "mens-watch-and-ring", 0.52, 0.4, 1.7], ["street-band-2", "mens-watch-and-ring", 0.62, 0.5, 1],
  ["knot-ring-1", "person-with-pink-nail-polish-holds-a-silver-paint-brush", 0.36, 0.66, 1.75], ["knot-ring-2", "person-with-pink-nail-polish-holds-a-silver-paint-brush", 0.4, 0.5, 1],
  ["frost-ring-1", "rose-gold-wedding-ring-with-large-stone", 0.52, 0.42, 1.5], ["frost-ring-2", "rose-gold-wedding-ring-with-large-stone", 0.52, 0.5, 1],
  ["bloom-stack-1", "rose-gold-ornate-wedding-ring", 0.42, 0.6, 1.15], ["bloom-stack-2", "rose-gold-ornate-wedding-ring", 0.42, 0.7, 1.7],
  ["candlelight-ring-1", "gold-ring-with-white-dimonds-and-a-large-stone", 0.48, 0.56, 1.25], ["candlelight-ring-2", "gold-ring-with-white-dimonds-and-a-large-stone", 0.47, 0.52, 2.2],
  ["night-band-1", "close-up-of-a-hand-with-a-ring-on-it", 0.5, 0.56, 1.25], ["night-band-2", "close-up-of-a-hand-with-a-ring-on-it", 0.5, 0.52, 2.1],
  ["forged-band-1", "blowtorch-shaping-ring", 0.52, 0.5, 1], ["forged-band-2", "ring-forged-in-fire", 0.52, 0.5, 1],
  ["triple-layer-1", "dainty-gold-necklace", 0.5, 0.46, 1, m], ["triple-layer-2", "womens-gold-necklace", 0.52, 0.62, 1], ["triple-layer-3", "gold-chain-necklace-on-corner", 0.5, 0.6, 1],
  ["full-circle-1", "delicate-gold-chain", 0.48, 0.5, 1, m], ["full-circle-2", "delicate-gold-chain", 0.47, 0.84, 2.2, m],
  ["lagoon-1", "pretty-gold-necklace", 0.5, 0.5, 1, m], ["lagoon-2", "womens-necklace-set", 0.5, 0.6, 1],
  ["swallow-1", "gold-bird-necklace", 0.62, 0.5, 1, m], ["swallow-2", "bird-necklace", 0.52, 0.5, 1, m],
  ["anchor-black-silver-1", "anchor-bracelet-for-men", 0.51, 0.5, 1, m], ["anchor-black-gold-1", "anchor-bracelet-leather", 0.5, 0.5, 1, m], ["anchor-navy-gold-1", "anchor-bracelet-mens", 0.48, 0.5, 1, m], ["anchor-maroon-gold-1", "womens-anchor-bracelet", 0.49, 0.5, 1, m],
  ["anchor-worn-1", "mens-anchor-bracelet", 0.4, 0.5, 1], ["anchor-worn-2", "leather-anchor-bracelet-for-men", 0.4, 0.36, 1.3],
  ["ember-black-1", "chakra-bracelet", 0.5, 0.5, 1, m], ["ember-black-2", "7-chakra-bracelet", 0.5, 0.5, 1, m], ["ember-navy-1", "navy-blue-chakra-bracelet", 0.5, 0.5, 1, m], ["ember-navy-2", "chakra-balancing-bracelet", 0.5, 0.5, 1, m], ["ember-violet-1", "chakra-bracelet-for-women", 0.5, 0.5, 1, m], ["ember-violet-2", "purple-chakra-bracelet", 0.5, 0.5, 1, m],
  ["arrow-cuff-1", "gold-arrow-bracelet", 0.5, 0.5, 1, m], ["crystal-bangle-1", "bangle-bracelet-with-jewels", 0.5, 0.5, 1.15, m], ["bazaar-bangle-1", "patterned-bangle", 0.5, 0.5, 1.15, m], ["bangle-stack-1", "stacked-bracelets", 0.46, 0.5, 1, m],
  ["midnight-choker-1", "black-velvet-choker-necklace", 0.55, 0.48, 1.05], ["midnight-choker-2", "black-choker-gold-bead", 0.5, 0.5, 1, m],
  ["crystal-violet-1", "purple-gemstone-necklace", 0.48, 0.5, 1, m], ["crystal-violet-2", "gemstone-jewelry", 0.5, 0.5, 1, m], ["crystal-blue-1", "blue-gemstone-pendant", 0.45, 0.5, 1, m], ["crystal-blue-2", "gemstone-necklace", 0.5, 0.5, 1, m],
  ["crane-1", "silver-origami-necklace", 0.42, 0.5, 1, m], ["crane-2", "womens-green-turtleneck", 0.55, 0.6, 1], ["crane-3", "origami-crane-necklace", 0.5, 0.5, 1, m],
  ["threader-1", "threader-necklace-closeup", 0.6, 0.5, 1, m], ["threader-2", "silver-threader-necklace", 0.5, 0.5, 1, m],
  ["bar-pendant-1", "choker-pendant-closeup", 0.45, 0.5, 1, m], ["bar-pendant-2", "choker-with-gold-pendant", 0.5, 0.5, 1, m],
  ["blue-heart-1", "photo-of-a-persons-neck-with-a-gold-necklace", 0.5, 0.72, 1.35],
  ["moon-star-3", "womens-hand-moon-bracelet-", 0.5, 0.5, 1],
  ["vow-pair-1", "wedding-vows-and-wedding-rings", 0.7, 0.55, 1.25], ["vow-pair-2", "wedding-rings-with-wedding-vows", 0.55, 0.48, 1.3],
  ["rose-pair-1", "rose-gold-wedding-ring", 0.5, 0.29, 1.8], ["rose-pair-2", "rose-gold-wedding-ring", 0.5, 0.4, 1],
  // Full-frame pictures for the home and About pages: [name, original, x, y, zoom, tone, width, height]
  ["wide-gold", "necklace-laying-on-a-monstera-leaf", 0.6, 0.5, 1, "", 1600, 1500], ["wide-dark", "mens-anchor-bracelet", 0.42, 0.5, 1, "", 1600, 1100], ["wide-stone", "purple-gemstone-necklace", 0.3, 0.5, 1.12, m, 1600, 1100],
  ["about-hero", "woman-looks-to-the-right-with-her-hand-on-her-chin", 0.5, 0.35, 1, "", 1600, 2000], ["about-hands", "hands-holding-each-other-above-blue-clear-water", 0.5, 0.6, 1, "", 1200, 1500],
  ["about-with", "womens-gold-necklace", 0.5, 0.5, 1, "", 1467, 1467], ["about-without", "bare", 0.5, 0.5, 1, "", 1467, 1467],
];
const crop = async (file, x, y, zoom, tone, w, h) => {
  const src = path.join(from, `${file}.jpg`), { width, height } = await sharp(src).metadata(), s = Math.min(width / w, height / h) / zoom;
  const cw = Math.round(w * s), ch = Math.round(h * s), at = (c, size, all) => Math.round(Math.max(0, Math.min(all - size, c * all - size / 2)));
  const cut = sharp(src).extract({ left: at(x, cw, width), top: at(y, ch, height), width: cw, height: ch }).resize(w, h);
  return tone ? cut.linear([1.02, 0.99, 0.945], [0, 0, 0]) : cut;
};
(async () => {
  await Promise.all(rows.map(async ([name, file, x, y, zoom, tone = "", w = W, h = H]) => (await crop(file, x, y, zoom, tone, w, h)).webp({ quality: 82 }).toFile(path.join(to, `${name}.webp`))));
  // The moon and the star share one picture, one above the other.
  const half = async (file, y) => (await crop(file, 0.5, y, 1.15, m, W, H / 2)).toBuffer();
  await sharp({ create: { width: W, height: H, channels: 3, background: "#fff" } }).composite([{ input: await half("moon-friendship-bracelet", 0.5), left: 0, top: 0 }, { input: await half("sun-friendship-bracelet", 0.5), left: 0, top: H / 2 }]).webp({ quality: 82 }).toFile(path.join(to, "moon-star-1.webp"));
})();
