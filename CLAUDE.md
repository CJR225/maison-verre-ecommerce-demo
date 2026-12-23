# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project status

Early ecommerce storefront: Next.js 16 (App Router, `src/`, Turbopack), TypeScript, Tailwind 4, Better Auth, Drizzle ORM, Neon Postgres. Products, categories, stock, guest bag items and saved items live in Postgres. Product pages can add to the bag and save for later; `/bag` lists the bag with quantity and remove controls. Saved items have no page yet. No checkout, orders, payments, auth UI or deployment config exist yet. The `/collections/*` and footer routes the pages link to don't exist yet. Product images are Unsplash URLs; other hosts must be allowed in `next.config.ts`.

## Environment

Copy `.env.example` to `.env.local` (`.env*` is gitignored except `.env.example`):
- `DATABASE_URL`: Neon connection string
- `BETTER_AUTH_SECRET`: `openssl rand -base64 32`. `src/lib/auth-secret.ts` rejects anything weaker, so builds and `/api/auth/*` fail without it. Use a different value per environment, and don't set `BETTER_AUTH_SECRETS`.
- `BETTER_AUTH_URL`: app base URL (`http://localhost:3000` locally)

`drizzle.config.ts` loads `.env.local`, then `.env`, via dotenv; Next.js loads it itself at runtime.

## Architecture

- `src/db/index.ts` exports `db`: Drizzle over the Neon **HTTP** driver (`drizzle-orm/neon-http`), stateless per query, so no interactive transactions. Switch to the Neon WebSocket `Pool` driver if transactions are needed. `neon()` runs at import time, so a missing `DATABASE_URL` fails the build.
- `src/db/schema.ts` is the single schema file used by both the `db` client and drizzle-kit.
- `src/db/bag.ts` holds guest bag/saved queries; `src/lib/guest.ts` manages the anonymous `guest_id` cookie that keys them; `src/app/actions.ts` holds the server actions that change them.
- `src/db/catalog.ts` holds the storefront queries; `src/lib/catalog.ts` holds only brand/campaign copy and formatting.
- `src/lib/auth.ts` is the Better Auth server instance using `drizzleAdapter(db, { provider: "pg" })`. `nextCookies()` must stay the last plugin so server actions can set cookies.
- `src/app/api/auth/[...all]/route.ts` mounts Better Auth at `/api/auth/*`.
- `src/lib/auth-client.ts` is the React client (`authClient`) for client components; on the server, call `auth.api.*` with `headers()`.

## Database conventions

- Money is integer cents in `*_cents` columns (USD); `formatPrice` takes cents.
- Stock is a column on `products`, not a table. Revisit only if variants or multiple locations are added.
- Each product has exactly one category. Categories with products can't be deleted (FK `restrict`).
- Product `details` and `care` are `text[]`, one entry per bullet.
- Bag and saved items are keyed by (`guest_id`, `product_id`) and never cached. The bag doesn't reserve stock.
- "New In" is the newest products by `created_at`, not a category or flag.
- Enforce invariants in the database (`not null`, `unique`, `check`), not only in app code.
- Pages read through `src/db/catalog.ts` and `src/db/bag.ts`, never `db` directly. Display queries use `"use cache"` with `cacheLife("minutes")`; anything transactional, such as checkout, must read stock uncached.
- Schema changes go through generated migrations in `drizzle/`; never edit one that has been applied. Seed data is a custom migration, so it reaches every environment.
- Migrate before building: `next build` queries the database and fails if there are no products.

## Database setup for auth

Better Auth tables (user, session, account, verification) do not exist yet. Auth works only after the Better Auth CLI generates them into the Drizzle schema and drizzle-kit migrates them. Regenerate when adding Better Auth plugins that need extra tables; app tables live in `schema.ts`, so generate auth tables to a separate file and re-export it, since the CLI can overwrite its output.
