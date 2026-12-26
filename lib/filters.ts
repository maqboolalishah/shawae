import type { CatalogItem } from "./catalog";
import { rs } from "./format";
import { MOODS } from "./types";

// Named collections: a mood, its picture, and the pieces that share it.
export const LINES = [
  { id: "gold", name: "Fine gold", line: "Thin chains and small charms, made to be layered.", photo: "/photos/wide-gold.webp", light: false, slugs: ["triple-layer", "full-circle", "swallow", "lagoon", "arrow-cuff", "bangle-stack"] },
  { id: "dark", name: "After dark", line: "Black cord and bare metal, for any wrist.", photo: "/photos/wide-dark.webp", light: false, slugs: ["anchor-wrap", "midnight-choker", "night-band", "street-band", "bar-pendant"] },
  { id: "stone", name: "Set in stone", line: "Violet, sea blue and a little frost.", photo: "/photos/wide-stone.webp", light: true, slugs: ["crystal-point", "frost-ring", "ember-beads", "candlelight-ring"] },
] as const;

export interface Filters { type?: string; mood?: string; finish?: string; line?: string; under?: string; engrave?: string }
export function pick(items: CatalogItem[], f: Filters) {
  const line = LINES.find((l) => l.id === f.line), under = Number(f.under) || 0;
  return items.filter((p) =>
    (!f.type || p.category === f.type) && (!f.mood || p.moods.some((m) => m === f.mood)) && (!f.finish || p.finishes.some((c) => c.name === f.finish)) &&
    (!line || line.slugs.some((s) => s === p.slug)) && (!under || p.price <= under) && (!f.engrave || p.engrave));
}
// What a filtered page calls itself, when it isn't simply a type of piece.
export function heading(f: Filters) {
  const line = LINES.find((l) => l.id === f.line), mood = MOODS.find((m) => m.id === f.mood), under = Number(f.under) || 0;
  if (line) return { title: line.name, line: line.line };
  if (f.engrave) return { title: "Made personal", line: "A name, a date or a heart, engraved on the metal." };
  if (under) return { title: `${mood?.name ?? "Pieces"} under ${rs(under)}`, line: mood?.line ?? "Small price, same shine." };
  return mood ? { title: mood.name, line: mood.line } : null;
}
