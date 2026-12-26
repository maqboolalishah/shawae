import type { Category, Finish, Mood, Product } from "../types";
import type { Store } from "./local";

// Sample range, so the shop never looks empty. Names, prices, sizes, stock and materials are stand-ins.
// The pictures are free stock photos (see docs/photos.md), so they show other makers' pieces:
// swap in your own in /admin before you sell anything. Orbit pair is a 3D drawing.
const FINISH = {
  silver: ["Silver tone", "#d5d8da"], gold: ["Gold tone", "#c9973a"], rose: ["Rose gold tone", "#d59f86"], black: ["Black", "#24272a"], navy: ["Navy", "#2a3557"], violet: ["Violet", "#7b4fa3"], blue: ["Sea blue", "#2f93ad"],
  "black-silver": ["Black and silver", "#5a5f63"], "black-gold": ["Black and gold", "#5c4a26"], "navy-gold": ["Navy and gold", "#33406b"], "maroon-gold": ["Maroon and gold", "#6d2a35"],
  "silver-black": ["Silver and black", "#84898c"], "silver-gold": ["Silver and gold", "#dfc794"],
} as const;
type F = keyof typeof FINISH;
const RING = ["5", "6", "7", "8", "9", "10", "11", "12"];
const NECK = ["40 cm", "45 cm", "50 cm", "55 cm"];
const WRIST = ["16 cm", "18 cm", "20 cm", "22 cm"];

// Each finish is its colour, its stock, then its photos: "x-1" is /photos/x-1.webp.
type Row = [slug: string, name: string, category: Category, price: number, was: number | null, finishes: [F, number, ...string[]][], sizes: string[], moods: Mood[], tagline: string, description: string, extra?: Partial<Product>];
const rows: Row[] = [
  ["triple-layer", "Triple Layer necklace", "chain", 3600, null, [["gold", 16, "triple-layer-1", "triple-layer-2", "triple-layer-3"]], NECK, ["everyday", "date-night", "gift"], "Three chains, one clasp.", "A fine chain, a slim bar and a small textured disc, already layered so they never tangle."],
  ["anchor-wrap", "Anchor Wrap bracelet", "chain", 2800, 3300, [["black-gold", 9, "anchor-black-gold-1", "anchor-worn-1", "anchor-worn-2"], ["black-silver", 12, "anchor-black-silver-1"], ["navy-gold", 8, "anchor-navy-gold-1"], ["maroon-gold", 6, "anchor-maroon-gold-1"]], WRIST, ["everyday", "gift", "loud"], "Goes round twice. Stays put.", "Soft cord that wraps the wrist and hooks onto a metal anchor. Looks right on anybody."],
  ["frost-ring", "Frost ring", "ring", 3400, null, [["rose", 8, "frost-ring-1", "frost-ring-2"]], RING, ["date-night", "gift"], "Small storm, bright edge.", "One cool grey stone in a ring of tiny clear ones, on a slim rose gold band."],
  ["moon-star", "Moon and Star bracelets", "couple", 3800, null, [["gold", 2, "moon-star-1", "moon-star-3"]], WRIST, ["gift", "everyday"], "One of you is the moon.", "Two fine chain bracelets, a crescent and a star. Decide between you who wears which.", { pair: true }],
  ["street-band", "Street band", "ring", 2900, null, [["silver", 14, "street-band-1", "street-band-2"]], RING, ["everyday", "loud"], "One ring. Whole mood.", "A wide, brushed band with a raised centre. Made to be the only thing you need on that hand."],
  ["crystal-point", "Crystal Point pendant", "pendant", 2300, null, [["violet", 11, "crystal-violet-1", "crystal-violet-2"], ["blue", 9, "crystal-blue-1", "crystal-blue-2"]], NECK, ["everyday", "gift", "loud"], "Pick your colour. Feel things.", "A cut crystal point on a long beaded chain, in deep violet or sea blue."],
  ["vow-pair", "Vow pair", "couple", 5400, 6200, [["silver-black", 7, "vow-pair-1", "vow-pair-2"]], RING, ["gift", "date-night"], "Yes, in two sizes.", "A silver-tone ring with a bright stone, and a dark band to stand beside it.", { pair: true, engrave: true }],
  ["knot-ring", "Knot ring", "ring", 2600, null, [["gold", 10, "knot-ring-1", "knot-ring-2"]], RING, ["loud", "everyday"], "Tied once. Never undone.", "Two chunky golden strands that cross over and hold on to each other."],
  ["bangle-stack", "Bangle stack", "chain", 3900, null, [["gold", 12, "bangle-stack-1"]], [], ["date-night", "loud", "gift"], "Hear yourself arrive.", "Plain, crystal and arrow bangles, sold together. Wear all of them, or share."],
  ["swallow", "Swallow necklace", "pendant", 2400, null, [["gold", 13, "swallow-1", "swallow-2"]], NECK, ["everyday", "gift"], "It always comes home.", "A tiny bird in flight on a fine chain. Small enough to forget, until somebody asks."],
  ["orbit-pair", "Orbit pair", "couple", 4800, 5600, [["silver-black", 10], ["silver-gold", 8], ["gold", 5]], RING, ["gift", "date-night"], "Two rings that found each other.", "Two smooth domed rings, sized separately. Wear the same shape in your own metal.", { pair: true, engrave: true }],
  ["ember-beads", "Ember bead bracelet", "chain", 1900, null, [["black", 15, "ember-black-1", "ember-black-2"], ["navy", 9, "ember-navy-1", "ember-navy-2"], ["violet", 7, "ember-violet-1", "ember-violet-2"]], WRIST, ["everyday", "gift"], "Seven colours, one calm hand.", "Round stone-look beads on a stretch cord, with a run of colour on one side."],
  ["candlelight-ring", "Candlelight ring", "ring", 3900, 4500, [["gold", 6, "candlelight-ring-1", "candlelight-ring-2"]], RING, ["date-night", "gift"], "For the question, or the answer.", "A square stone held high on a slim band, with a curve of tiny stones hugging it."],
  ["blue-heart", "Blue Heart pendant", "pendant", 2200, null, [["gold", 1, "blue-heart-1"]], NECK, ["gift", "date-night"], "They like you. They like you a lot.", "A little white heart with a deep blue centre, on a fine chain."],
  ["midnight-choker", "Midnight choker", "chain", 2100, null, [["black", 14, "midnight-choker-1", "midnight-choker-2"]], NECK, ["loud", "date-night"], "One black line. That's the look.", "Soft black cord that sits close to the neck, with a single gold bead at the front."],
  ["full-circle", "Full Circle necklace", "chain", 2500, null, [["gold", 12, "full-circle-1", "full-circle-2"]], NECK, ["everyday", "gift"], "Ends where it started.", "A fine chain with one open circle. The easiest thing you'll ever put on."],
  ["crane", "Paper Crane pendant", "pendant", 2400, null, [["silver", 9, "crane-1", "crane-2", "crane-3"]], NECK, ["gift", "everyday"], "Folded once, kept forever.", "An origami crane drawn in fine silver-tone lines."],
  ["rose-pair", "Rose pair", "couple", 5600, null, [["rose", 5, "rose-pair-1", "rose-pair-2"]], RING, ["gift", "date-night"], "Different rings. Same story.", "A jewelled ring and a plain faceted band in matching rose gold tone.", { pair: true, engrave: true }],
  ["arrow-cuff", "Arrow cuff", "chain", 1800, null, [["gold", 11, "arrow-cuff-1"]], [], ["everyday", "gift"], "Pointing somewhere good.", "A slim open bangle that ends in an arrowhead. Squeeze gently to fit."],
  ["lagoon", "Lagoon necklace", "chain", 3500, null, [["gold", 8, "lagoon-1", "lagoon-2"]], NECK, ["date-night", "gift"], "Sea on the inside, sun on the outside.", "Two layers of fine chain with small coins and a run of turquoise beads."],
  ["night-band", "Night band", "ring", 2700, null, [["silver", 10, "night-band-1", "night-band-2"]], RING, ["date-night", "everyday"], "Only shows off in the dark.", "A slim textured band that catches whatever light there is."],
  ["bloom-stack", "Bloom stack", "ring", 4200, null, [["rose", 6, "bloom-stack-1", "bloom-stack-2"]], RING, ["date-night", "gift"], "A flower and its shadow.", "Two rings that sit as one: a petalled stone setting and a faceted band."],
  ["threader", "Threader necklace", "pendant", 2300, null, [["silver", 8, "threader-1", "threader-2"]], NECK, ["everyday", "date-night"], "Pull it through. Done.", "A straight bar that slips through a small ring, so you choose how low it hangs."],
  ["bazaar-bangle", "Bazaar bangle", "chain", 2200, null, [["gold", 9, "bazaar-bangle-1"]], [], ["loud", "gift"], "All the colour of a Friday market.", "A gold-tone bangle with a band of woven pattern set into it."],
  ["bar-pendant", "Bar pendant", "pendant", 2100, null, [["gold", 0, "bar-pendant-1", "bar-pendant-2"]], NECK, ["everyday"], "Says less. Means it.", "A slim golden bar on a black cord."],
  ["crystal-bangle", "Crystal bangle", "chain", 2400, null, [["gold", 10, "crystal-bangle-1"]], [], ["date-night", "gift"], "A full circle of small lights.", "Tiny stones all the way along a slim gold-tone bangle."],
  ["forged-band", "Forged band", "ring", 2600, null, [["gold", 30, "forged-band-1", "forged-band-2"], ["silver", 30, "forged-band-2", "forged-band-1"]], RING, ["loud", "everyday"], "Straight out of the fire.", "A plain round band, first in a small batch of thirty per finish.", { dropId: "second-pour" }],
];

export function seed(now = Date.now()): Store {
  const at = (days: number) => new Date(now + days * 86_400_000).toISOString();
  return {
    products: rows.map(([slug, name, category, price, compareAt, finishes, sizes, moods, tagline, description, extra], i): Product => ({
      id: slug, slug, name, tagline, description, category, moods, price, compareAt, sizes, pair: false, engrave: false, dropId: null, status: "live", createdAt: at(-i),
      material: "To be confirmed",
      details: [...(category === "couple" ? ["Two pieces, one for each of you"] : []), ...(category === "pendant" ? ["Chain or cord included"] : []), sizes.length ? "Unisex sizing" : "One size", "Gift box"],
      ...extra,
      finishes: finishes.map(([f, stock, ...shots]): Finish => ({ id: f, name: FINISH[f][0], hex: FINISH[f][1], stock, photos: shots.length ? shots.map((x) => `/photos/${x}.webp`) : [1, 2].map((n) => `/pieces/${slug}-${f}-${n}.webp`) })),
    })),
    drops: [{ id: "second-pour", name: "The second pour", blurb: "Sixty plain bands, two finishes, one evening. After that the fire goes out.", startsAt: at(9).slice(0, 11) + "15:00:00.000Z" }],
    orders: [],
    subscribers: [],
    nextOrder: 1001,
    settings: {
      announcement: "Free delivery over Rs 6,000. 10% off: FIRSTPOUR", saleName: "Hot price", promoCode: "FIRSTPOUR", promoPercent: 10,
      shippingFee: 250, freeShippingOver: 6000, deliveryDays: "3 to 5 days", returnDays: 7,
      codEnabled: true, cardTest: true, bankDetails: "", whatsapp: "", email: "", instagram: "", tiktok: "",
    },
  };
}
