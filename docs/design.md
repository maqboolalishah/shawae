# Revision, 26 December 2026

The first build (below) was too busy and too pink for a unisex shop. What holds now:

- Hero: the word wears the jewellery (`components/home/hero-metal.ts`): at the size the letters would wear it: a ring on three letters, a fine chain that slithers through the word (over one letter, behind the next), two linked rings, a necklace with a small heart. Letters hide whatever is behind them and show up in the metal. Between types each piece breaks into drops and pours into the next. Gold on ivory letters, over a slow film of two bands on stone (it replaced the cherry background). No pink.
- Name: Shawae is Khowar for pearls, or jewellery (the owner's own meaning). On About the name stands under snowy peaks (`design/render-peaks.cjs`, drawn, not a photo of Chitral) with the logo's zigzag drawn along the ridge. "Made in Pakistan" with the flag sits on About only (removed from the hero at the owner's request).
- Say it in pearls (`components/home/pearl-name.tsx`, `lib/strand.ts`, `lib/morse.ts`), straight after the hero: type a name and it threads onto a strand of pearls in Morse code, hung in an arch of violet satin (`design/render-satin.cjs`) on the light page; the first, black version was rejected. The saved picture never shows the answer. Frames run only while the thread moves.
- Cards: the first version's arch is back, in silver. It turns over on hover, pictures melt into each other, and cards settle as they scroll in (CSS scroll timeline, so phones stay smooth).
- Couples: one stage split down the middle, graphite for you and light for your person, with the two rings linked across the line. Each half holds its own name and size; metals and the button sit on the line below. The rings turn only when touched.
- Homepage order now: hero, say it in pearls, new in (4), types, signatures (collections), couples, gift guide, promise and services, next pour. Structure borrowed from big jewellery houses (collections, gifts by price, services); words and pictures are our own.
- Homepage (first revision): hero, new in, shop by type, engraved rings, good to know, next drop. One section per job.
- Colours: charcoal `ink`/`night`, ivory `paper`, lavender `fog`/`mist`/`steel`, plum `accent` for sale notes. Gold is deep and used everywhere it means "touch this" or "price": `foil` (polished gradient, always ink text) on main buttons, the top bar and picked options; `gold` for lines, rings and link underlines; `glow` as gold text on dark; `bronze` as gold text on ivory.
- Logo: owner's artwork, in `components/wordmark.tsx` (letters take the text colour, stones stay champagne gold), `app/icon.svg`, `app/apple-icon.png`, `app/opengraph-image.png`, `public/favicon.ico`, `public/brand`. Minimum 96 px wide.
- Motion: panels slide, pictures fade, the hero metal moves and melts on scroll. No other scroll effects, no page transitions.
- Hero film: violet pearls roll in and away (`design/pearl-film.swift`), because Shawae means pearls.
- The hero runs for everyone, also with "reduce motion", battery saver or data saver on: the owner asked for it after seeing it frozen on a phone. The pause button is what makes that fair, so keep it. "Reduce motion" still turns off the big scroll effects.
- Phones: the hero does not melt, and 3D loads only on touching a name field.

---

# Shawae store: design

**Why:** a unisex jewellery store (rings, chains, couples sets, pendants) for a young, mostly female audience. Modern and minimal in layout, wild in motion, professional to buy from.

**Direction picked by the owner:** A, Liquid. Cherry and pop pink, Playfair italic display, Figtree text, molten metal as the one recurring idea: things pour, drip, melt and set.

**Decided by the owner:** Next.js, full ecommerce, a content-rich homepage with strong transitions, dummy data for now (database and APIs later), real photos added later.

**Approaches considered:** (1) fresh build, (2) headless platform such as Shopify, (3) reuse the tested XAAN shop engine with a new front. Chose 3: stock, orders and admin are already proven, and lib/data/source.ts leaves one place to plug in a database.

**Jewellery specifics:** a product has finishes (each with its own stock and photos), optional sizes, `pair` (two sizes, one per person) and `engrave` (up to 12 characters per piece). Stock is counted per finish, not per size.

**Homepage order:** liquid hero, ribbon, new in, category pour (pinned), couples (rings interlock, live engraving), chain builder (physics), best of the shop (filterable), pick your metal, budget slider, next pour (countdown), good to know, questions, footer.

**Not included:** customer accounts (guest checkout plus order tracking instead), customer reviews (none invented; add once real ones exist).

**Motion rules:** everything works with reduced motion; heavy canvases pause off screen; nothing blocks buying.

## Photos and About (2026-12-27)
- Real photos everywhere except Orbit pair (3D, because the couples section engraves it live). Sources and licence: `docs/photos.md`.
- Collections are moods now (Fine gold, After dark, Set in stone), in `lib/filters.ts`.
- About is one idea from the owner: an outfit isn't complete without jewellery. Hero is a mirror (`components/about/mirror.tsx`): the same portrait in shadow without jewellery, and in colour with it inside a gold rim that drifts, follows the pointer and opens as you scroll. Then the story as one sentence that lights up word by word, the name, Made in Pakistan, and "who's it for" (`for-whom.tsx`, names and picks in `content/pages.ts`).
