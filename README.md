# Patidar Doors

Website for **Patidar Doors** (D2C brand of **Patidar Timbers**) — teak timbers,
made-to-measure doors, plywood and WPC, factory direct. The site showcases the
full catalogue online and drives footfall to the physical store.
Built with Vite + React + TypeScript.

Five categories (Timbers, Doors, Ply, WPC, NFC), a 3D opening that starts from a still picture, a page for every product, a
door priced to the quarter inch, a brass nameplate to try on it, any door in a photo of your own doorway, and an order that
leaves on WhatsApp. How it is built, and why, is in `CLAUDE.md`; what the owner has decided is in `docs/decisions.md`.

## Run it

```bash
npm install
npm run dev        # local dev server
npm run build      # typecheck, sitemap, production build, one HTML file per page → dist/
npm run serve      # serve dist/ the way Vercel does (vercel.json's rules, a real 404)
npm run lint       # oxlint
npm run images:build   # regenerate optimized photos + manifest (needs the raw photo folders)
npm run catalog:fetch  # pull the published Supabase catalogue into the bundle (no-op if unconfigured)
npm run catalog:seed   # regenerate supabase/seed.sql from local data (idempotent)
```

The client edits products in the custom **/admin** dashboard (in `src/admin/`, backed by
Supabase). Setup, security and the auto-rebuild webhook: `docs/admin-setup.md`.

End-to-end test (drives real Chrome through the pages, a door's sizes, the cart, the order, the phone pages and try at home):

```bash
npm run build && npm run serve     # one terminal
npm run verify:e2e                 # another; OUT=<folder> for its pictures
npm run verify:geometry            # the arithmetic behind try at home
```

Business details (phone, WhatsApp, email, address, maps link) live once in `src/config.ts`.

## Deploy

Vercel builds `main` with `npm run build` and serves `dist/` by `vercel.json`. The catalogue is read from Supabase in the
visitor's browser, so a change in `/admin` shows without a new build; `npm run catalog:fetch` refreshes the copy that ships
with the site.

## Project layout

```
src/
  main.tsx              ← sends /admin to src/admin and everything else to src/site
  config.ts             ← business details
  site/                 ← the storefront: pages, home page, 3D, styles
  pages/TryAtHome.tsx   ← a door in a photo of your doorway (with components/tryathome/)
  admin/                ← the owner's dashboard
  data/                 ← the catalogue, its sections, prices, questions
  cart/CartContext.tsx  ← the cart (kept in localStorage)
scripts/                ← the build's steps, the picture and font tools, the two verifiers
docs/                   ← the owner's decisions, every design round, admin setup
```

The rest of `src/components`, `src/pages` and `src/styles/global.css` belongs to the storefront before December 2026. Only
`/admin` still uses parts of it.
