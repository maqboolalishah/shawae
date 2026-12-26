import { rs } from "./format";
import { totals } from "./totals";

export interface ChatLine { name: string; detail?: string; price: number; qty: number }

// The message a shopper sends us. They can still edit it before it goes.
export function orderMessage(lines: ChatLine[], s: Parameters<typeof totals>[1], promo = "") {
  const t = totals(lines.reduce((n, l) => n + l.price * l.qty, 0), s, promo);
  return [
    "Hi Shawae, I'd like to order:",
    "",
    ...lines.map((l) => `${l.qty} x ${l.name}${l.detail ? ` (${l.detail})` : ""}: ${rs(l.price * l.qty)}`),
    "",
    ...(t.discount ? [`Code ${promo.trim().toUpperCase()}: -${rs(t.discount)}`] : []),
    `Delivery: ${t.shipping ? rs(t.shipping) : "free"}`,
    `Total: ${rs(t.total)}`,
    "",
    "Name:",
    "Address:",
    "City:",
  ].join("\n");
}
export const chatLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
