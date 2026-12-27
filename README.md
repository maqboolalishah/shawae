# Shawae

Unisex jewellery store: rings, chains, pendants and couples sets. Next.js 16, Tailwind 4, Three.js.

    npm install
    npm run dev      # http://localhost:4700
    npm test         # shop rules: stock, sizes, codes, drops, orders
    npm run build

## Admin

`/admin`, with the `ADMIN_PASSWORD` in `.env.local` (not committed). Products, photos, finishes, sizes, engraving, stock, drops, orders, email list and settings are all edited there. Transparent PNG or WebP photos look best; the first photo is the cover and the second appears on hover.

## What is a stand-in

- **Database:** a file, `.data/store.json`, created on first run from `lib/data/seed.ts`. Delete `.data` to start over. On Vercel nothing can be saved, so ordering is closed there. To connect a real database, implement `DataSource` in `lib/data/source.ts` and return it from `lib/data/index.ts`; nothing else changes.
- **Card payment:** "Card, test only" asks for no card and moves no money. Turn it off in Settings before launch.
- **Emails:** none are sent. New orders and sign-ups appear in the admin.
- **Products, prices, copy and pictures:** samples. The pictures in `public/pieces` are 3D renders.

## Footage

The hero film is "A Close-Up of Rolling Beads" by Artem Podrez from [Pexels](https://www.pexels.com/video/a-close-up-of-rolling-beads-7235045/), under the [Pexels License](https://www.pexels.com/license/) (free for commercial use; the clip itself may not be resold). `design/pearl-film.swift` coloured it violet and made the looping versions in `public/video`.

## Before launch

1. Replace the sample products and photos, and fill in each real material.
2. Add WhatsApp, email, Instagram and bank details in Settings.
3. Read the delivery, returns, privacy and terms pages in `content/pages.ts` and have them checked.
4. Connect a database, then real card payments and order emails.
5. Set `ADMIN_PASSWORD` and `NEXT_PUBLIC_SITE_URL` on the host.

## Where things are

- `components/home` homepage sections; the liquid hero pauses while phones scroll
- `lib/jewels.ts` the 3D rings, loaded only when someone reaches for the couples rings; `design/render-*.cjs` redraw their still pictures
- `app/globals.css` colours: ink, paper, fog, mist, steel, and oxblood for small signals
- `components/store` cart, product and checkout; `components/admin` admin
- `docs/design.md` design decisions; `design/` the three first directions
