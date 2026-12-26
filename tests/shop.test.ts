import { existsSync } from "node:fs";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { createLocalSource } from "../lib/data/local";
import { seed } from "../lib/data/seed";
import { createShowcaseSource } from "../lib/data/showcase";
import type { DataSource } from "../lib/data/source";
import { saleNote } from "../lib/format";
import { spell, toMorse } from "../lib/morse";
import { describeOptions } from "../lib/options";
import { checkoutSchema, productSchema } from "../lib/schemas";
import { makeSession, passwordMatches, sessionIsValid } from "../lib/session";
import { totals } from "../lib/totals";
import { chatLink, orderMessage } from "../lib/whatsapp";

let dir: string;
let shop: DataSource;
beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "shawae-"));
  shop = createLocalSource(dir);
});

const drip = { productId: "street-band", finishId: "silver", size: "7", qty: 1 };
const pair = { productId: "orbit-pair", finishId: "silver-black", size: "7", size2: "10", text: "Ali", text2: "Sana", qty: 1 };
const order = (items: object[], more = {}) =>
  checkoutSchema.parse({ items, payment: "cod", name: "Test Shopper", phone: "0300 1234567", email: "", address: "1 Test Street", city: "Lahore", notes: "", ...more });
const stock = async (id: string, finish: string) => (await shop.adminGetProduct(id))!.finishes.find((c) => c.id === finish)!.stock;
const place = async (items: object[], more = {}) => {
  const r = await shop.createOrder(order(items, more));
  if (!r.ok) throw new Error(r.error);
  return (await shop.getOrderByToken(r.token))!;
};
const refuse = async (items: object[], more = {}) => {
  const r = await shop.createOrder(order(items, more));
  return r.ok ? "accepted" : r.error;
};
const editable = async (id: string) => {
  const p = (await shop.adminGetProduct(id))!;
  return productSchema.parse({ ...p, finishes: p.finishes.map((c) => ({ ...c, stockWas: c.stock })) });
};

describe("orders", () => {
  it("uses shop prices, adds delivery, keeps choices and takes stock", async () => {
    const o = await place([{ ...drip, price: 1 }]);
    expect(o).toMatchObject({ number: "SH-1001", subtotal: 2900, discount: 0, shipping: 250, total: 3150, status: "new", paid: false });
    expect(o.items[0]).toMatchObject({ name: "Street band", finish: "Silver tone", options: { size: "7", size2: "", text: "" } });
    expect(await stock("street-band", "silver")).toBe(13);
  });
  it("keeps both sizes and engravings of a couples set", async () => {
    const o = await place([pair]);
    expect(o.items[0].options).toEqual({ size: "7", size2: "10", text: "Ali", text2: "Sana" });
    expect(describeOptions(o.items[0].options)).toBe("Size 7 and 10, engraved Ali + Sana");
    expect(await stock("orbit-pair", "silver-black")).toBe(9);
  });
  it("applies the code before checking for free delivery", async () => {
    expect(await place([drip, { ...drip, size: "8" }], { promo: "firstpour" })).toMatchObject({ subtotal: 5800, discount: 580, promo: "FIRSTPOUR", shipping: 250, total: 5470 });
    expect(await place([drip, drip, drip])).toMatchObject({ shipping: 0, total: 8700 });
    expect(await refuse([drip], { promo: "NOPE" })).toMatch(/doesn't work/);
  });
  it("refuses missing or made-up choices", async () => {
    expect(await refuse([{ ...drip, size: "" }])).toMatch(/Pick a size/);
    expect(await refuse([{ ...drip, size: "99" }])).toMatch(/Pick a size/);
    expect(await refuse([{ ...pair, size2: "" }])).toMatch(/both sizes/);
    expect(await refuse([{ ...drip, text: "Hi" }])).toMatch(/can't be engraved/);
    expect(checkoutSchema.safeParse({ ...order([pair]), items: [{ ...pair, text: "Far too many letters" }] }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...order([pair]), items: [{ ...pair, text: "<b>x</b>" }] }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...order([pair]), items: [{ ...pair, text: "علی ♥" }] }).success).toBe(true);
    expect(await stock("orbit-pair", "silver-black")).toBe(10);
  });
  it("sells the last piece only once when orders arrive together", async () => {
    const last = { productId: "blue-heart", finishId: "gold", size: "45 cm", qty: 1 };
    const r = await Promise.all([1, 2, 3, 4].map(() => shop.createOrder(order([last]))));
    expect(r.filter((x) => x.ok)).toHaveLength(1);
    expect(await stock("blue-heart", "gold")).toBe(0);
  });
  it("adds up different sizes of one finish before checking stock", async () => {
    const two = (size: string) => ({ productId: "moon-star", finishId: "gold", size, size2: "20 cm", qty: 2 });
    expect(await refuse([two("18 cm"), two("16 cm")])).toMatch(/Only 2 left/);
    expect(await stock("moon-star", "gold")).toBe(2);
  });
  it("refuses unopened drops, drafts, sold-out finishes and closed ways to pay", async () => {
    expect(await refuse([{ ...drip, productId: "forged-band" }])).toMatch(/hasn't dropped/);
    expect(await refuse([{ productId: "bar-pendant", finishId: "gold", size: "45 cm", qty: 1 }])).toMatch(/sold out/);
    expect(await refuse([drip], { payment: "bank" })).toMatch(/way to pay/);
    await shop.adminSaveProduct({ ...(await editable("street-band")), status: "draft" }, "street-band");
    expect(await refuse([drip])).toMatch(/no longer for sale/);
  });
  it("never marks a test card order as paid", async () => {
    expect(await place([drip], { payment: "card" })).toMatchObject({ payment: "card", paid: false });
  });
  it("returns stock on cancel once, and takes it again on reopen", async () => {
    const both = { productId: "moon-star", finishId: "gold", size: "18 cm", size2: "20 cm", qty: 2 };
    const o = await place([both]);
    await shop.adminUpdateOrder(o.id, { status: "cancelled" });
    await shop.adminUpdateOrder(o.id, { status: "cancelled" });
    expect(await stock("moon-star", "gold")).toBe(2);
    await place([{ ...both, qty: 1 }]);
    expect((await shop.adminUpdateOrder(o.id, { status: "new" })).ok).toBe(false);
    expect(await stock("moon-star", "gold")).toBe(1);
  });
  it("counts every size when reopening a cancelled order", async () => {
    const one = (size: string) => ({ productId: "moon-star", finishId: "gold", size, size2: "20 cm", qty: 1 });
    const o = await place([one("16 cm"), one("18 cm")]);
    await shop.adminUpdateOrder(o.id, { status: "cancelled" });
    await place([one("22 cm")]);
    expect((await shop.adminUpdateOrder(o.id, { status: "new" })).ok).toBe(false);
    expect(await stock("moon-star", "gold")).toBe(1);
  });
  it("finds an order only with the matching phone, in any format", async () => {
    await place([drip]);
    expect(await shop.findOrder("sh-1001", "+92 300 1234567")).not.toBeNull();
    expect(await shop.findOrder("SH-1001", "0300 7654321")).toBeNull();
    expect(await shop.findOrder("SH-1001", "")).toBeNull();
  });
});

describe("sample range", () => {
  it("is valid and every picture exists", () => {
    for (const p of seed().products) {
      expect(productSchema.safeParse({ ...p, finishes: p.finishes.map((c) => ({ ...c, stockWas: c.stock })) }).success, p.slug).toBe(true);
      for (const f of p.finishes) for (const src of f.photos) expect(existsSync(path.join("public", src)), src).toBe(true);
    }
  });
});

describe("admin", () => {
  it("adds a product with its own link, even when the name repeats", async () => {
    const r = await shop.adminSaveProduct(await editable("street-band"), null);
    expect(r.ok && (await shop.adminGetProduct(r.id))!.slug).toBe("street-band-2");
  });
  it("keeps a sale made while the edit form was open", async () => {
    const form = await editable("street-band");
    form.finishes[0].stock = 20; // was 14, so +6
    await place([drip]);
    await shop.adminSaveProduct(form, "street-band");
    expect(await stock("street-band", "silver")).toBe(19);
  });
  it("hides drop products instead of selling them when the drop is deleted", async () => {
    await shop.adminDeleteDrop("second-pour");
    expect(await shop.getProductBySlug("forged-band")).toBeNull();
  });
  it("won't go live without photos, or accept outside photo links", async () => {
    const form = await editable("street-band");
    const withPhotos = (photos: string[]) => productSchema.safeParse({ ...form, finishes: [{ ...form.finishes[0], photos }] }).success;
    expect(withPhotos([])).toBe(false);
    expect(withPhotos(["/uploads/../../store.json"])).toBe(false);
    expect(withPhotos(["https://evil.test/x.png"])).toBe(false);
    expect(withPhotos(["/uploads/a-cut.webp"])).toBe(true);
  });
});

describe("money and words", () => {
  const rules = { shippingFee: 250, freeShippingOver: 6000, promoCode: "FIRSTPOUR", promoPercent: 10 };
  it("adds up", () => {
    expect(totals(2900, rules)).toEqual({ discount: 0, shipping: 250, total: 3150 });
    expect(totals(2900, { ...rules, promoCode: "" }, "")).toEqual({ discount: 0, shipping: 250, total: 3150 });
  });
  it("works out the sale note, and stays quiet without one", () => {
    expect(saleNote({ price: 4800, compareAt: 5600 }, "Hot price")).toBe("Hot price, 14% off");
    expect(saleNote({ price: 3000, compareAt: null }, "Hot price")).toBeNull();
  });
  it("writes a WhatsApp order with the right total", () => {
    const text = orderMessage([{ name: "Drip ring", detail: "Gold tone, Size 7", price: 2900, qty: 2 }], rules, "firstpour");
    expect(text).toContain("2 x Drip ring (Gold tone, Size 7): Rs 5,800\n\nCode FIRSTPOUR: -Rs 580\nDelivery: Rs 250\nTotal: Rs 5,470");
    expect(new URL(chatLink("923001234567", text)).searchParams.get("text")).toBe(text);
  });
});

describe("storage", () => {
  it("saves the sample shop on first read, so drop dates never move", async () => {
    const [first] = await shop.listDrops();
    expect(await createLocalSource(dir).listDrops()).toEqual([first]);
  });
  it("survives a restart", async () => {
    await place([drip]);
    expect(await createLocalSource(dir).adminListOrders()).toHaveLength(1);
  });
  it("never replaces a damaged file with sample data", async () => {
    await shop.getSettings();
    const file = path.join(dir, "store.json");
    await writeFile(file, "{ broken");
    await expect(createLocalSource(dir).listProducts()).rejects.toThrow();
    expect(await readFile(file, "utf8")).toBe("{ broken");
  });
  it("refuses to save on hosts that can't keep files", async () => {
    const show = createShowcaseSource();
    expect(await show.listProducts()).toHaveLength(27);
    await expect(show.createOrder(order([drip]))).rejects.toThrow("database");
    await expect(show.subscribe("a@b.co", "x")).rejects.toThrow("database");
  });
});

describe("admin session", () => {
  it("accepts only the right password and an untouched, current session", () => {
    expect(passwordMatches("a", "b")).toBe(false);
    const t = makeSession("secret", 0);
    expect(sessionIsValid(t, "secret", 1000)).toBe(true);
    expect(sessionIsValid(t, "changed", 1000)).toBe(false);
    expect(sessionIsValid(t, "secret", 8 * 86_400_000)).toBe(false);
    expect(sessionIsValid(`9${t}`, "secret", 1000)).toBe(false);
    expect(sessionIsValid(undefined, "secret")).toBe(false);
  });
});

describe("say it in pearls", () => {
  it("spells letters, numbers and accents, and drops what Morse can't say", () => {
    expect(toMorse("Shawae").map((l) => l.code)).toEqual(["...", "....", ".-", ".--", ".-", "."]);
    expect(toMorse("Zoé 7!").map((l) => l.char)).toEqual(["Z", "O", "E", " ", "7"]);
    expect(toMorse("A&B").map((l) => l.code)).toEqual([".-", ".-...", "-..."]);
    expect(toMorse("شواے")).toEqual([]);
  });
  it("strings one pearl per dot or dash, with seeds between letters", () => {
    const beads = spell("ab");
    expect(beads.filter((b) => b.kind !== "seed").map((b) => b.kind)).toEqual(["dot", "dash", "dash", "dot", "dot", "dot"]);
    expect(beads.filter((b) => b.kind === "seed")).toHaveLength(3);
    expect(new Set(beads.map((b) => b.key)).size).toBe(beads.length);
  });
});
