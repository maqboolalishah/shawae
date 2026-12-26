import type { Settings } from "./types";

type Rules = Pick<Settings, "shippingFee" | "freeShippingOver" | "promoCode" | "promoPercent">;

export const promoMatches = (code: string, s: Pick<Settings, "promoCode">) => s.promoCode !== "" && code.trim().toUpperCase() === s.promoCode.toUpperCase();

// The one place money is added up. The cart shows it, the server charges it.
export function totals(subtotal: number, s: Rules, promo = "") {
  const discount = promoMatches(promo, s) ? Math.round((subtotal * s.promoPercent) / 100) : 0;
  const goods = subtotal - discount;
  const shipping = s.freeShippingOver > 0 && goods >= s.freeShippingOver ? 0 : s.shippingFee;
  return { discount, shipping, total: goods + shipping };
}
