# The Crumb Basket Foundation

A Christian non-profit website built around John 6:12 — gathering small monthly $8 donations and pooling them to fund Gospel ministry projects.

## Architecture

- **Monorepo:** pnpm workspace (see `pnpm-workspace.yaml`).
- **Frontend artifact:** `artifacts/crumb-basket` — React + Vite + wouter + TanStack Query + Tailwind + shadcn. Served at `/`.
- **API artifact:** `artifacts/api-server` — Express 5 + Drizzle ORM + Postgres. Served at `/api`.
- **Shared libs:**
  - `lib/api-spec` — OpenAPI 3.1 contract; orval generates the next two libs.
  - `lib/api-client-react` — generated React Query hooks.
  - `lib/api-zod` — generated Zod schemas (used by API server for request validation).
  - `lib/db` — Drizzle schema + Postgres pool.

## Pages

- `/` — Home: hero, impact stats, "How it works", featured upcoming events, partner CTA.
- `/events` — Events list with Upcoming / Past filter.
- `/events/:id` — Event detail.
- `/partner` — giving page with Monthly / One-Time toggle. Monthly: $8/month via `/api/subscribe`. One-time: preset ($25/$50/$100/$250) or custom amount via `/api/donate`. Shows success/cancelled banner from `?status=` after Stripe redirect.
- `/contact` — Contact form. Persists to `contact_messages` table.

## Animation conventions

To keep scroll feel consistent across all pages, use the shared primitives in `artifacts/crumb-basket/src/components/`:

- **`Section`** — wrap every top-level `<section>` on every page in `<Section>`. Gives a uniform fade-up entrance when the section enters the viewport (700ms, ease-out, single-trigger). Accepts `delay`, `y`, `amount`, plus normal `className`/`id`. Honors `prefers-reduced-motion`.
- **`Reveal`** — wrap headings, cards, list items, or any inline child for the same fade-up. Use `delay={i * 0.06}` inside `.map()` for stagger.
- **`Typewriter`** — character-by-character text that triggers when scrolled into view (used on the John 6:12 quote on Home).

Rule of thumb: when adding a new section anywhere, use `<Section>` not bare `<section>`. When adding lists/grids, wrap items with `<Reveal delay={i * 0.06}>` for stagger.

## Brand

Brand palette derived from the Crumb Basket logo:
- Deep navy/slate `#1F3A57` (primary)
- Warm wheat gold `#D8A24A` (secondary)
- Soft pale blue `#C9D8E2` (accent)
- Cream/off-white `#FAF7F1` (page background)

Typography: Fraunces (serif headings) + Inter (body) via Google Fonts.

Logo assets live in `attached_assets/` and are imported via the `@assets/` Vite alias.

## Database

Three tables (defined in `lib/db/src/schema/`):
- `events` — public events list (seeded via `pnpm --filter @workspace/scripts run seed-crumb-basket`).
- `contact_messages` — contact form submissions.
- `subscribers` — captured before Stripe checkout; `status` field tracks lifecycle.

Push schema changes with: `pnpm --filter @workspace/db run push`.

## Stripe

The server prefers `STRIPE_SECRET_KEY_CB` (the Crumb Basket Foundation account, kevin@crumbbasket.org, acct_1TVtQjJqUG6SvSph) and falls back to `STRIPE_SECRET_KEY` (legacy, wrong account). `STRIPE_WEBHOOK_SECRET` must match a webhook endpoint created in the same Stripe account.

### Ticket sales

- `ticket_types.stripe_price_id` stores the Stripe Price for each tier.
- On server startup, `provisionStripePrices()` (called from `runStartupSeed()`) auto-creates Stripe Products/Prices for any ticket type missing a price ID — but only for events WITHOUT an external `ticketUrl` (Jeff Allen stays on iTickets). It searches Stripe by `metadata.eventSlug` + `metadata.ticketName` first and reuses existing products/prices, so dev and production share one Stripe catalog with no duplicates.
- `POST /api/tickets/checkout` uses the stored `stripePriceId` (falls back to inline `price_data` if null) and returns a Stripe Checkout URL.
- `POST /api/webhooks/stripe` (mounted with `express.raw` BEFORE `express.json()` in app.ts) verifies signatures with `STRIPE_WEBHOOK_SECRET` and emails kevin@crumbbasket.org via the Gmail connector on `checkout.session.completed`.
- Event detail page renders `TicketSelector` when the event has ticket types and no external `ticketUrl`.
- Production DB gets the `stripe_price_id` column automatically at Publish time (Replit diffs dev vs prod schema).

### Donations

- The $8/month recurring price is auto-provisioned: `getMonthlyDonationPriceId()` (api-server `lib/stripe-donation.ts`) finds the "Crumb Basket Monthly Partner" product via `metadata.crumbBasketDonation = monthly-partner` (creating product + recurring price if missing), caches in memory. `STRIPE_PRICE_ID` env var, if set, overrides. Provisioned eagerly at startup via `provisionStripePrices()`.
- `/api/subscribe` persists the subscriber row first, then creates a `subscription`-mode Checkout session with that price.
- `/api/donate` creates a `payment`-mode Checkout session with inline `price_data` for any amount ($1–$10,000; API validates 100–1,000,000 cents).
- Success/cancel URLs are derived from `PUBLIC_APP_URL` or the first entry of `REPLIT_DOMAINS` — never from request headers.

## SEO

- Each page renders a `<Seo>` component that imperatively sets document title, meta description, OG/Twitter tags, canonical link, and JSON-LD structured data (Organization on home, Event on event detail, ContactPage on contact).
- `public/robots.txt` and `public/sitemap.xml` are static.
- `index.html` provides default metadata, lang, favicon, and OG image.

## Codegen workflow

After editing `lib/api-spec/openapi.yaml`:
```
pnpm --filter @workspace/api-spec run codegen
```
This regenerates hooks in `lib/api-client-react/src/generated/` and Zod schemas in `lib/api-zod/src/generated/`.

## Common commands

- Typecheck everything: `pnpm run typecheck`
- Seed events: `pnpm --filter @workspace/scripts run seed-crumb-basket`
- Push DB schema: `pnpm --filter @workspace/db run push`
