import { rs } from "@/lib/format";
import { ENGRAVE_MAX, type Settings } from "@/lib/types";

// The words on the information pages. Fees, days and contact details come from Admin > Settings.
// These are drafts: read them, and have the privacy page and terms checked before launch.
export interface Page { title: string; intro: string; sections: [heading: string, body: string][] }

export const ways = (s: Settings) => [s.codEnabled && "cash on delivery", s.bankDetails && "bank transfer"].filter(Boolean).join(" or ") || "the options shown at checkout";
const fee = (s: Settings) => `Delivery is ${rs(s.shippingFee)}${s.freeShippingOver ? `, and free on orders over ${rs(s.freeShippingOver)}` : ""}.`;

// The meaning of the name and the idea behind the brand come from the owner.
export const about = {
  dark: { title: ["Dressed.", "Almost."], lead: "The outfit is on. The hair is done. Something is missing." },
  bright: { title: ["Dressed.", "Complete."], lead: "It was the jewellery. It always is." },
  // The story, read one word at a time. A path is a small picture set in the sentence.
  story: ["First, the clothes.", "/photos/mirror-bright-phone.webp", "Then the mirror. It all looks good. It just doesn't look finished. Then the clasp closes,", "/photos/about-with.webp", "a ring slips on,", "/photos/street-band-1.webp", "and there you are."],
  point: "A complete outfit isn't complete without jewellery. So that's what we make: the piece that completes it.",
  word: { title: "Pearls, or jewellery", body: "That's what shawae means in Khowar, the language of Chitral, in the mountains of northern Pakistan. The whole shop in one word, so we made it our name." },
  made: { title: "Made in Pakistan", body: "The name comes from here, and so does the jewellery." },
  gift: { title: "Now, who's it for?", body: "The best pieces are often fastened by somebody who loves you." },
  // Who, the piece we'd pick (its web address), and why. A piece that leaves the shop drops off the list.
  people: [
    ["Your person", "rose-pair", "Two rings, one box. You wear yours, they wear theirs."],
    ["Your mother", "lagoon", "Small enough for every day, so it won't stay in the drawer."],
    ["Your brother", "anchor-wrap", "He'll say he doesn't wear bracelets. Give it a week."],
    ["Your best friend", "moon-star", "One keeps the moon, the other keeps the star."],
    ["You", "triple-layer", "Three chains, one clasp, no occasion needed."],
  ] as [string, string, string][],
};

export const pages = {
  faq: (s: Settings): Page => ({
    title: "Ask away",
    intro: "The things people ask before they buy.",
    sections: [
      ["How do I pay?", `By ${ways(s)}. You don't need an account.`],
      ["How long does delivery take?", `${s.deliveryDays}, anywhere in Pakistan. ${fee(s)}`],
      ["How do I know my ring size?", "Open Find your size, match a bank card to your screen, then lay a ring you already wear on the circle. It takes about a minute."],
      ["How do couples sets work?", "You get two pieces in one box. Pick a size for each of you, and add a name or date to each one if the set can be engraved."],
      ["What can I engrave?", `Up to ${ENGRAVE_MAX} characters per piece: letters in any language, numbers, spaces and a heart.`],
      ["Can I return something?", s.returnDays ? `Yes, within ${s.returnDays} days, as long as it's unworn. Engraved pieces can only come back if they arrive damaged or wrong.` : "Only if it arrives damaged or isn't what you ordered."],
      ["What is a pour?", "A small batch that opens at a set time. You can see the piece before then, but you can't buy it until the countdown ends."],
      ["Where's my order?", "Open Track an order and enter your order number and phone number."],
      ...(s.whatsapp ? [["Can I order on WhatsApp?", "Yes. Tap Order on WhatsApp on a piece or in your bag. Your order is already written, so just add your name and address and send it."] as [string, string]] : []),
    ],
  }),
  shipping: (s: Settings): Page => ({
    title: "Delivery and returns",
    intro: `We deliver all over Pakistan in ${s.deliveryDays}.`,
    sections: [
      ["Delivery", `${fee(s)} We'll call or message if we need help finding you.`],
      ["Payment", `Pay by ${ways(s)}.${s.bankDetails ? " Bank transfer orders ship once the payment arrives." : ""}`],
      ["Returns", s.returnDays ? `Changed your mind? Send it back within ${s.returnDays} days of delivery, unworn and in its box. You pay for return delivery, and we refund the piece once we've checked it.` : "We don't take change-of-mind returns."],
      ["Engraved pieces", "They're made for one person only, so we can't take them back unless they arrive damaged or the engraving is wrong."],
      ["Damaged or wrong item", "Tell us as soon as you spot it, with a photo. We'll replace it or refund you, and we cover the delivery."],
    ],
  }),
  privacy: (s: Settings): Page => ({
    title: "Privacy",
    intro: "What we keep, why we keep it, and how to have it removed.",
    sections: [
      ["When you order", "We keep your name, phone, address, any engraving, and your email (if you give it) so we can make and deliver your order and help if something goes wrong." + (s.whatsapp ? " If you order on WhatsApp, your messages also pass through WhatsApp, under its own privacy policy." : "")],
      ["When you join the list", "We keep your email to tell you about new pieces. Ask us to take you off at any time."],
      ["On your device", "Your bag, wishlist, discount code and screen size match are saved in your browser only. This site has no advertising or tracking cookies."],
      ["Who sees it", "Only us, and the courier who needs your name, phone and address to deliver. We don't sell your details."],
      ["Your choices", `You can ask to see, fix or delete what we hold about you${s.email ? ` by writing to ${s.email}` : " through the contact page"}.`],
    ],
  }),
  terms: (s: Settings): Page => ({
    title: "Terms",
    intro: "The short version of how buying from us works.",
    sections: [
      ["Orders", "Placing an order is an offer to buy. It becomes final when we confirm it. If something is out of stock or priced wrongly, we'll tell you and cancel it."],
      ["Prices", "Prices are in Pakistani rupees. Delivery is added at checkout."],
      ["Pours", "First come, first served. A piece in your bag isn't reserved until you place the order."],
      ["Engraving", "We engrave exactly what you type, so check the spelling. We can refuse words that are hateful or illegal."],
      ["Returns", s.returnDays ? `Unworn pieces can come back within ${s.returnDays} days. See Delivery and returns.` : "See Delivery and returns."],
      ["Photos and finishes", "We try to show finishes accurately, but screens differ."],
    ],
  }),
};
