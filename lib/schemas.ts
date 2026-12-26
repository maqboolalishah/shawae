import { z } from "zod";
import { CATEGORIES, ENGRAVE_MAX, MOODS } from "./types";

const text = (max: number) => z.string().trim().max(max);
const need = (label: string, max = 200) => z.string().trim().min(1, `${label} is needed.`).max(max, `${label} is too long.`);
const money = z.number().int("Use whole rupees.").min(0).max(10_000_000);
const phone = z
  .string()
  .transform((v) => v.replace(/[^\d+]/g, ""))
  .refine((v) => /^\+?\d{10,14}$/.test(v), "Enter a phone number we can call, like 0300 1234567.");
const optionalEmail = z.union([z.literal(""), z.email("That email doesn't look right.")]);

const engraving = z.string().trim().max(ENGRAVE_MAX, `Engraving fits ${ENGRAVE_MAX} characters.`).regex(/^[\p{L}\p{M}\p{N} .&+'♥-]*$/u, "Engraving can use letters, numbers, spaces and ♥.").default("");
const size = z.string().max(30).default("");
export const checkoutSchema = z.object({
  items: z.array(z.object({ productId: z.string().max(60), finishId: z.string().max(60), size, size2: size, text: engraving, text2: engraving, qty: z.number().int().min(1).max(20) })).min(1, "Your bag is empty.").max(50),
  payment: z.enum(["cod", "bank", "card"]),
  name: need("Your name", 100),
  phone,
  email: optionalEmail,
  address: need("Your address", 400),
  city: need("Your city", 80),
  notes: text(500),
  promo: text(30).default(""),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

const photo = z.string().regex(/^\/(photos|pieces|uploads)\/[\w.-]+$/, "That photo path isn't allowed.");
export const productSchema = z.object({
  name: need("A name", 80),
  tagline: text(140),
  description: text(2000),
  category: z.enum(CATEGORIES.map((c) => c.id)),
  moods: z.array(z.enum(MOODS.map((m) => m.id))),
  price: money.min(1, "Set a price."),
  compareAt: money.nullable(),
  finishes: z
    .array(
      z.object({
        id: z.string().max(60),
        name: need("Each finish's name", 40),
        hex: z.string().regex(/^#[0-9a-f]{6}$/i, "Pick a finish."),
        stock: z.number().int().min(0).max(100_000),
        stockWas: z.number().int().min(0),
        photos: z.array(photo).max(12),
      }),
    )
    .min(1, "Add at least one finish."),
  details: z.array(text(200)).max(20),
  sizes: z.array(need("Each size", 30)).max(30),
  pair: z.boolean(),
  engrave: z.boolean(),
  material: text(120),
  dropId: z.string().nullable(),
  status: z.enum(["live", "draft"]),
}).refine((p) => p.status === "draft" || p.finishes.every((c) => c.photos.length), { message: "Every finish needs a photo before this can go live.", path: ["finishes"] })
  .refine((p) => p.compareAt === null || p.compareAt > p.price, { message: "The old price should be higher than the price.", path: ["compareAt"] });
export type ProductInput = z.infer<typeof productSchema>;

export const dropSchema = z.object({ name: need("A name", 60), blurb: text(300), startsAt: z.iso.datetime("Pick a date and time.") });
export type DropInput = z.infer<typeof dropSchema>;

const handle = z.string().trim().max(60).transform((v) => v.replace(/^@/, "")).refine((v) => /^[\w.]*$/.test(v), "Enter just the username, without a link.");
export const settingsSchema = z.object({
  announcement: text(140),
  saleName: text(30),
  promoCode: text(30).transform((v) => v.toUpperCase()),
  promoPercent: z.number().int().min(0).max(90),
  shippingFee: money,
  freeShippingOver: money,
  deliveryDays: need("Delivery time", 40),
  returnDays: z.number().int().min(0).max(365),
  codEnabled: z.boolean(),
  cardTest: z.boolean(),
  bankDetails: text(600),
  whatsapp: z.string().transform((v) => v.replace(/\D/g, "")).refine((v) => v === "" || /^\d{10,15}$/.test(v), "Use the full number with country code, like 923001234567."),
  email: optionalEmail,
  instagram: handle,
  tiktok: handle,
}).refine((s) => s.codEnabled || s.cardTest || s.bankDetails, { message: "Keep at least one way to pay: cash on delivery or bank details.", path: ["codEnabled"] });
export type SettingsInput = z.infer<typeof settingsSchema>;

export const emailSchema = z.email("That email doesn't look right.").max(200);
export const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "Something needs fixing.";
