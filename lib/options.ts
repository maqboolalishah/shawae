import { type Options, type Product } from "./types";

// "Size 7 and 9, engraved Ali + Sana"
export function describeOptions(o: Options) {
  const size = [o.size, o.size2].filter(Boolean).join(" and ");
  const text = [o.text, o.text2].filter(Boolean).join(" + ");
  return [size && (/^\d+$/.test(o.size) ? `Size ${size}` : size), text && `engraved ${text}`].filter(Boolean).join(", ");
}

// What is wrong with a shopper's choices, or null when they are fine.
export function optionsError(p: Pick<Product, "name" | "sizes" | "pair" | "engrave">, o: Options): string | null {
  const wants = p.sizes.length ? (p.pair ? [o.size, o.size2] : [o.size]) : [];
  if (wants.some((s) => !p.sizes.includes(s))) return p.pair ? `Pick both sizes for ${p.name}.` : `Pick a size for ${p.name}.`;
  if (!p.pair && (o.size2 || o.text2)) return `${p.name} is a single piece.`;
  if (!p.sizes.length && o.size) return `${p.name} comes in one size.`;
  if (!p.engrave && (o.text || o.text2)) return `${p.name} can't be engraved.`;
  return null;
}
