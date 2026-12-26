# Shawae store: design

**Why:** a unisex jewellery store (rings, chains, couples sets, pendants) for a young, mostly female audience. Modern and minimal in layout, wild in motion, professional to buy from.

**Direction picked by the owner:** A, Liquid. Cherry and pop pink, Playfair italic display, Figtree text, molten metal as the one recurring idea: things pour, drip, melt and set.

**Decided by the owner:** Next.js, full ecommerce, a content-rich homepage with strong transitions, dummy data for now (database and APIs later), real photos added later.

**Approaches considered:** (1) fresh build, (2) headless platform such as Shopify, (3) reuse the tested XAAN shop engine with a new front. Chose 3: stock, orders and admin are already proven, and lib/data/source.ts leaves one place to plug in a database.

**Jewellery specifics:** a product has finishes (each with its own stock and photos), optional sizes, `pair` (two sizes, one per person) and `engrave` (up to 12 characters per piece). Stock is counted per finish, not per size.

**Homepage order:** liquid hero, ribbon, new in, category pour (pinned), couples (rings interlock, live engraving), chain builder (physics), best of the shop (filterable), pick your metal, budget slider, next pour (countdown), good to know, questions, footer.

**Not included:** customer accounts (guest checkout plus order tracking instead), customer reviews (none invented; add once real ones exist).

**Motion rules:** everything works with reduced motion; heavy canvases pause off screen; nothing blocks buying.
