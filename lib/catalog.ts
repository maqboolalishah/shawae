import { dropOf, isLocked } from "./drops";
import type { Category, Drop, Mood, Product } from "./types";

// The slim version of a product that is sent to the browser.
export interface CatalogItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: Category;
  moods: Mood[];
  price: number;
  compareAt: number | null;
  sizes: string[];
  pair: boolean;
  engrave: boolean;
  createdAt: string;
  locked: boolean;
  opensAt: string | null;
  finishes: { id: string; name: string; hex: string; stock: number; photo: string; photo2: string }[];
}

export const toCatalog = (products: Product[], drops: Drop[]): CatalogItem[] =>
  products.map((p) => ({
    id: p.id, slug: p.slug, name: p.name, tagline: p.tagline, category: p.category, moods: p.moods, price: p.price, compareAt: p.compareAt, sizes: p.sizes, pair: p.pair, engrave: p.engrave, createdAt: p.createdAt,
    locked: isLocked(p, drops), opensAt: dropOf(p, drops)?.startsAt ?? null,
    finishes: p.finishes.map((c) => ({ id: c.id, name: c.name, hex: c.hex, stock: c.stock, photo: c.photos[0] ?? "", photo2: c.photos[1] ?? "" })),
  }));

export const inStock = (p: CatalogItem) => p.finishes.some((c) => c.stock > 0);
