export const CATEGORIES = [
  { id: "ring", name: "Rings", one: "ring", line: "Small thing. First thing noticed.", sizeName: "Ring size" },
  { id: "chain", name: "Chains and bracelets", one: "chain", line: "For the neck, the wrist, or both.", sizeName: "Length" },
  { id: "couple", name: "Couples sets", one: "set", line: "One for you. One for your person.", sizeName: "Size" },
  { id: "pendant", name: "Pendants", one: "pendant", line: "For feelings that need somewhere to hang.", sizeName: "Length" },
] as const;
export type Category = (typeof CATEGORIES)[number]["id"];
export const categoryOf = (id: Category) => CATEGORIES.find((c) => c.id === id)!;

export const MOODS = [
  { id: "everyday", name: "Everyday", line: "Put it on. Forget it's there. Get compliments." },
  { id: "date-night", name: "Date night", line: "Something to catch the candlelight." },
  { id: "gift", name: "Gifts", line: "Look like you planned this for weeks." },
  { id: "loud", name: "Main character", line: "Subtle is somebody else's job." },
] as const;
export type Mood = (typeof MOODS)[number]["id"];

export interface Finish {
  id: string;
  name: string;
  hex: string;
  stock: number;
  photos: string[]; // the first one is the cover
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: Category;
  moods: Mood[];
  price: number;
  compareAt: number | null;
  finishes: Finish[]; // stock is counted per finish
  sizes: string[]; // empty means one size
  pair: boolean; // two pieces, so two sizes and two engravings
  engrave: boolean;
  details: string[];
  material: string;
  dropId: string | null;
  status: "live" | "draft";
  createdAt: string;
}

// What a shopper picked on top of the finish. Empty strings mean not picked or not offered.
export interface Options { size: string; size2: string; text: string; text2: string }
export const NO_OPTIONS: Options = { size: "", size2: "", text: "", text2: "" };
export const ENGRAVE_MAX = 12;

export interface Drop {
  id: string;
  name: string;
  blurb: string;
  startsAt: string;
}

export const ORDER_STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentMethod = "cod" | "bank" | "card";

export interface OrderItem {
  productId: string;
  finishId: string;
  name: string;
  finish: string;
  options: Options;
  photo: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  number: string;
  token: string; // secret part of the customer's order link
  createdAt: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  promo: string;
  shipping: number;
  total: number;
  payment: PaymentMethod;
  status: OrderStatus;
  paid: boolean;
  customer: { name: string; phone: string; email: string; address: string; city: string; notes: string };
}

export interface Subscriber {
  email: string;
  createdAt: string;
  source: string;
}

export interface Settings {
  announcement: string;
  saleName?: string; // shown beside the discount on anything with an old price
  promoCode: string; // empty turns the discount code off
  promoPercent: number;
  shippingFee: number;
  freeShippingOver: number; // 0 turns free shipping off
  deliveryDays: string;
  returnDays: number;
  codEnabled: boolean;
  cardTest: boolean; // a stand-in for online card payments: no card is asked for, no money moves
  bankDetails: string; // bank transfer is offered only when this is filled in
  whatsapp: string;
  email: string;
  instagram: string;
  tiktok: string;
}

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
