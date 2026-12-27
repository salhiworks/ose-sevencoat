# For AI agents working in this shop

A Vite, React and TypeScript storefront on `@profitstudio/online-store-engine`.
The engine owns prices, stock, checkout, orders, email and the dashboard at
`/admin/`. This repository owns only how the shop looks and reads. The person
you work with is probably not a developer: use plain words, do the technical
part yourself, and say what you did in one or two sentences.

## Where things are

| File | Holds |
| --- | --- |
| `src/storefront.ts` | What the owner can edit in the dashboard, product types and their attributes |
| `src/content.ts` | The words, pictures, colour and type the shop starts with |
| `src/demo.ts` | Sample products, delivery, taxes and orders for the demo |
| `src/*.tsx`, `src/store.css` | The pages and the design |
| `public/pictures/` | Pictures, as `<name>-480.webp`, `-960`, `-1600`, `-2400` |
| `.env.production` | The website's public values, written by setup. It belongs in the website's ZIP, and in Git |

Commands: `npm run dev` (the demo, no accounts needed), `npm run build:demo`,
`npm run build` (the real website; needs `.env.production`), `npm run doctor`,
`npm run setup`.

## Rules

1. **Never handle a secret.** Do not ask for, read, print or store passwords,
   API keys or tokens. `RESEND_API_KEY` and any Stripe key are typed by the
   owner into Supabase (Edge Functions, Secrets). If one appears in the chat,
   tell them to replace it. Only the publishable key belongs in this folder.
2. **Setup needs the owner's yes.** Run `npm run setup -- --plan --project
   <ref> --site <address>` first and tell the owner, in plain words, which
   project it names and what would change. Run it again with `--yes` instead of
   `--plan` only after they agree. Exit code 3 means a step only they can do:
   relay the `→` line. It never creates a project or spends money, and neither do you.
3. **Never compute money or stock here.** Prices, totals, tax, delivery and
   availability come from the engine's hooks. Never edit `node_modules`, the
   database, or `supabase/functions/store/` (setup writes it).
4. **Keep owner content editable.** Words and pictures live in
   `src/storefront.ts` and `src/content.ts`, not in the components. Removing or
   renaming a field that is already in use needs a higher `contentVersion` and
   a migration: see "Content versions" in
   `node_modules/@profitstudio/online-store-engine/docs/STOREFRONT-CONTRACT.md`.
   `STOREFRONT-RUNTIME.md` beside it lists the hooks.
5. **Say only what is true.** No invented reviews, ratings, awards, sales
   numbers, certificates, materials or origins. Ask the owner.
6. **Keep the quality.** Text contrast 4.5:1 or better, touch targets 44 px,
   no sideways scrolling at 320 px, visible keyboard focus, reduced motion
   respected, fonts from this website only. Each product has real alternative text.
7. **Pictures.** Only ones the owner has the right to use. Run
   `npm install --no-save sharp`, then `node scripts/pictures.mjs <folder>
   public/pictures`: it writes the sizes the website uses and prints what to put
   in `src/demo.ts`. Record where they came from in `PHOTOS.md`.

## This shop's special part

`Face` in `src/parts.tsx` draws a piece in front of its surface. A piece needs two pictures: `alone` and `surface`, as product attributes, or as the same fields on each value of the options Finish or Shape. `looks()` collects them; `sizeOf()` decides from the height and the width in centimetres how large the piece is drawn, so a tall vase looks tall and a small box looks small. A piece without these pictures shows its first photograph, filling the tile. A link such as `/products/bottle-vase?finish=Gold` opens a product with that finish chosen. The first screen (`Wall` in `src/home.tsx`) takes one to five pieces; the headline stands to the left of the first one, so choose an upright piece for it.

## Before you say it is done

`npm run build:demo`, then look at the home page, one product page and the
checkout at 390 px and 1440 px wide. If `.env.production` exists, run
`npm run doctor` too. Do not commit or push unless the owner asks.
