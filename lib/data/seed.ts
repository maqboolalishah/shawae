import type { Category, Finish, Mood, Product } from "../types";
import type { Store } from "./local";

// Sample range, so the shop never looks empty. Names, prices, sizes and materials are stand-ins:
// edit or replace everything in /admin. The pictures in /public/pieces are 3D renders, not photos.
const FINISH = {
  silver: ["Silver tone", "#d5d2da"], gold: ["Gold tone", "#e8b84f"], black: ["Black", "#2b2530"], pearl: ["Pearl", "#f7ece8"],
  "silver-black": ["Silver and black", "#8b8590"], "silver-gold": ["Silver and gold", "#dfc794"],
} as const;
type F = keyof typeof FINISH;
const RING = ["5", "6", "7", "8", "9", "10", "11", "12"];
const NECK = ["40 cm", "45 cm", "50 cm", "55 cm"];
const WRIST = ["16 cm", "18 cm", "20 cm"];

type Row = [slug: string, name: string, category: Category, price: number, was: number | null, finishes: [F, number][], sizes: string[], moods: Mood[], tagline: string, description: string, extra?: Partial<Product>];
const rows: Row[] = [
  ["drip-ring", "Drip ring", "ring", 2900, null, [["silver", 14], ["gold", 9], ["black", 6]], RING, ["everyday", "loud"], "Caught mid-melt.", "A thick band that looks poured, not cast. Every side catches light differently, so nobody sees the same ring twice."],
  ["orbit-pair", "Orbit pair", "couple", 4800, 5600, [["silver-black", 10], ["silver-gold", 8], ["gold", 5]], RING, ["gift", "date-night"], "Two rings that found each other.", "Two smooth domed rings, sized separately. Wear the same shape in your own metal.", { pair: true, engrave: true }],
  ["link-up-chain", "Link Up chain", "chain", 3600, null, [["silver", 16], ["gold", 7], ["black", 9]], NECK, ["everyday", "loud"], "Goes with a hoodie. Goes with a suit.", "Rounded cable links with real weight to them. Wear it alone or hang a pendant on it."],
  ["big-feelings-pendant", "Big Feelings pendant", "pendant", 2400, null, [["silver", 12], ["gold", 10], ["black", 3]], NECK, ["gift", "loud"], "Heart on the outside.", "A puffed-up heart, as subtle as you are. Comes on a fine chain.", { engrave: true }],
  ["main-character-ring", "Main Character ring", "ring", 3200, null, [["silver", 8], ["gold", 8], ["black", 5]], RING, ["loud", "date-night"], "Everyone else is supporting cast.", "One big faceted stone on a swelling band. Pink on silver, red on gold, violet on black."],
  ["half-half-chain", "Half & Half chain", "chain", 3900, 4500, [["silver", 9], ["gold", 6]], NECK, ["everyday", "date-night"], "Can't decide? Same.", "Pearls down one side, links down the other. Turn it to match your mood."],
  ["drip-pair", "Drip pair", "couple", 5200, null, [["silver-black", 7], ["silver-gold", 7]], RING, ["gift", "loud"], "Melted from the same pour.", "Two molten bands, one for each of you. No two sides match, but the pair does.", { pair: true, engrave: true }],
  ["thorn-ring", "Thorn ring", "ring", 2700, null, [["silver", 11], ["black", 8]], RING, ["loud"], "Friendly until provoked.", "Soft little spikes all the way round. Smooth on the inside, where it matters."],
  ["soft-launch-pearls", "Soft Launch pearls", "chain", 3900, null, [["pearl", 13]], NECK, ["date-night", "gift"], "Not your grandmother's.", "One even strand of round pearl beads that looks right on absolutely anybody."],
  ["half-yours-pendants", "Half Yours pendants", "couple", 3800, null, [["silver-black", 12], ["silver-gold", 6], ["gold", 2]], NECK, ["gift"], "Useless apart. That's the point.", "One heart, broken on purpose. Two halves, two chains, two people.", { pair: true, engrave: true }],
  ["halo-ring", "Halo ring", "ring", 2500, null, [["silver", 15], ["gold", 12], ["black", 10]], RING, ["everyday", "gift"], "One smooth swell of metal.", "Slim at the back, full at the front. The easiest ring you'll ever put on.", { engrave: true }],
  ["spark-pendant", "Spark pendant", "pendant", 2200, null, [["silver", 9], ["gold", 9], ["black", 7]], NECK, ["everyday"], "Four points, no notes.", "A sharp little star that sits right at the collarbone. Comes on a fine chain."],
  ["rope-chain", "Rope chain", "chain", 4200, null, [["silver", 8], ["gold", 8]], NECK, ["everyday", "loud"], "Twisted, in a good way.", "A tight twist that flashes when you move. Sits flat and never tangles your hoodie strings."],
  ["same-rope-bracelets", "Same Rope bracelets", "couple", 4400, null, [["silver-black", 8], ["silver-gold", 8], ["black", 6]], WRIST, ["gift", "everyday"], "Tied together, politely.", "Two twisted bracelets, sized for two different wrists.", { pair: true }],
  ["triple-ring", "Triple ring", "ring", 2300, null, [["silver", 10], ["gold", 9], ["black", 4]], RING, ["everyday"], "Three rings, one decision.", "Three fine bands joined at the back. The stacked look, without the stacking."],
  ["north-pendant", "North star pendant", "pendant", 2300, null, [["silver", 8], ["gold", 8]], NECK, ["gift", "everyday"], "Bright enough to be found by.", "A puffy five-point star for people who get lost on purpose. Comes on a fine chain.", { engrave: true }],
  ["boss-signet", "Boss signet", "ring", 3000, null, [["silver", 9], ["gold", 7], ["black", 6]], RING, ["loud", "gift"], "Sign nothing. Look important.", "A classic signet with the corners melted off. The smooth oval top is waiting for your initials.", { engrave: true }],
  ["heavy-link-bracelet", "Heavy Link bracelet", "chain", 2800, 3300, [["silver", 10], ["gold", 5], ["black", 5]], WRIST, ["loud", "everyday"], "Makes a nice sound on the table.", "Chunky oval links that sit close to the wrist."],
  ["crush-pendant", "Crush pendant", "pendant", 2200, null, [["silver", 9], ["gold", 1]], NECK, ["gift", "date-night"], "They like you. They like you a lot.", "Five round petals, no plucking needed. Comes on a fine chain."],
  ["orbit-ring", "Pearl Orbit ring", "ring", 2600, null, [["silver", 7], ["gold", 7]], RING, ["date-night", "gift"], "One small moon, held in place.", "A pearl bead caught in the gap of a slim round band."],
  ["paperclip-chain", "Paperclip chain", "chain", 3100, null, [["silver", 12], ["gold", 10]], NECK, ["everyday"], "Office supplies, promoted.", "Long flat links, light enough to layer with everything else you own."],
  ["tear-pendant", "Happy Tears pendant", "pendant", 2100, null, [["silver", 9], ["gold", 0]], NECK, ["date-night"], "Crying, but make it shine.", "A full, heavy drop with a mirror finish. Comes on a fine chain."],
  ["rope-ring", "Rope ring", "ring", 2600, null, [["silver", 30], ["gold", 30]], RING, ["loud", "everyday"], "Seven turns, no loose ends.", "A fat twisted band, first in a small batch of thirty per finish.", { dropId: "second-pour" }],
];

export function seed(now = Date.now()): Store {
  const at = (days: number) => new Date(now + days * 86_400_000).toISOString();
  return {
    products: rows.map(([slug, name, category, price, compareAt, finishes, sizes, moods, tagline, description, extra], i): Product => ({
      id: slug, slug, name, tagline, description, category, moods, price, compareAt, sizes, pair: false, engrave: false, dropId: null, status: "live", createdAt: at(-i),
      material: "To be confirmed",
      details: [...(category === "couple" ? ["Two pieces, one for each of you"] : []), ...(category === "pendant" ? ["Chain included"] : []), "Unisex sizing", "Gift box"],
      ...extra,
      finishes: finishes.map(([f, stock]): Finish => ({ id: f, name: FINISH[f][0], hex: FINISH[f][1], stock, photos: [1, 2].map((n) => `/pieces/${slug}-${f}-${n}.webp`) })),
    })),
    drops: [{ id: "second-pour", name: "The second pour", blurb: "Sixty rope rings, two finishes, one evening. After that the mould cools down.", startsAt: at(9).slice(0, 11) + "15:00:00.000Z" }],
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
