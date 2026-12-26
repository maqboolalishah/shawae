// Saves public/couple-rings.webp, the picture shown before the 3D rings load. Needs the shop running on 4700.
// node design/render-couple.cjs <path to a playwright install>
const path = require("path"), sharp = require("sharp"), { chromium } = require(process.argv[2] || "playwright");
(async () => {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] }), p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
  await p.goto("http://localhost:4700/couples");
  await p.getByLabel("Engraving on your ring").focus();
  await p.locator("canvas:not(.invisible)").waitFor();
  await p.mouse.move(5, 5);
  await p.waitForTimeout(500);
  await p.addStyleTag({ content: "html,body,body *{background:transparent!important} header,#couple{display:none!important}" });
  const png = await p.locator("canvas").screenshot({ omitBackground: true });
  await b.close();
  await sharp(png).resize(1400).webp({ quality: 86 }).toFile(path.join(__dirname, "../public/couple-rings.webp"));
})();
