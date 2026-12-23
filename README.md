# Maison Verre

A luxury fashion storefront built with Next.js 16, TypeScript, Postgres and Better Auth, developed with Claude Code.

![Maison Verre home page with a split editorial hero titled The Long Shadow](docs/screenshots/home.webp)

> This is a portfolio demo. Maison Verre is a fictional brand, the catalog is sample data, and there is no checkout: nothing can be bought.

**Contents:** [Features](#features) · [Architecture](#architecture) · [Engineering decisions](#engineering-decisions) · [What I learned with Claude Code](#built-with-claude-code-what-i-learned) · [Roadmap](#roadmap) · [Real-world uses](#real-world-uses) · [Run it locally](#run-it-locally)

## Features

### Browse the catalog

New arrivals and category pages read from Postgres and share one product grid.

![New In page showing a four-column product grid](docs/screenshots/new-in.webp)

### View a product

Each product page shows price, live-catalog stock state, details and care. Shoppers can add to the bag or save for later without an account.

![Silk bomber jacket product page showing Only 2 left](docs/screenshots/product.webp)

### Search

The header opens a search popup. Results come from Postgres full-text search, so "jackets" also finds "jacket".

| Search popup | Results |
| --- | --- |
| ![Search popup open over the New In page](docs/screenshots/search-popup.webp) | ![Three search results for jacket](docs/screenshots/search-results.webp) |

### Manage the bag

Guests can change quantities and remove items. A quantity can't be raised past the stock available.

![Shopping bag with two products and a subtotal](docs/screenshots/bag.webp)

### Create an account

Customers can sign up, sign in and sign out with an email and password.

![Create an account form](docs/screenshots/sign-up.webp)

### Shop on a phone

| Home | Product |
| --- | --- |
| <img src="docs/screenshots/home-mobile.webp" alt="Home page on a phone" width="300"> | <img src="docs/screenshots/product-mobile.webp" alt="Product page on a phone" width="300"> |

On 23 December 2026, the home and product pages each scored 100 for accessibility, best practices and SEO in a local Lighthouse mobile audit. Performance was not measured.

## Architecture

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 App Router, React 19, TypeScript |
| Styling | Tailwind CSS 4 with custom design tokens |
| Database | Neon Postgres |
| Data access | Drizzle ORM with generated migrations |
| Authentication | Better Auth, email and password |

```mermaid
flowchart LR
  Browser --> Pages["Pages (server components)"]
  Browser --> Actions["Server actions"]
  Browser --> AuthAPI["/api/auth (Better Auth)"]
  Pages --> Catalog["Catalog queries, cached"]
  Pages --> Bag["Bag queries, never cached"]
  Actions --> Bag
  Catalog --> DB[("Neon Postgres")]
  Bag --> DB
  AuthAPI --> DB
```

## Engineering decisions

- **The database enforces the rules.** Prices are integer cents, and Postgres checks reject negative prices, negative stock and empty bag lines. See [`schema.ts`](src/db/schema.ts).
- **Repeated clicks can't outrun stock.** Adding to the bag is a single insert-or-update that increases the quantity only while it is below the stock just read. The bag doesn't reserve stock, so a future checkout must check again. See [`bag.ts`](src/db/bag.ts).
- **Caching follows the data.** Catalog queries are cached for about a minute. Bag data is personal, so it is never cached and streams into a prerendered page. See [`catalog.ts`](src/db/catalog.ts) and the [bag page](src/app/bag/page.tsx).
- **Search uses the existing database.** Postgres ranks name matches above category and description matches, with no extra search service. A larger catalog would need an index. See [`catalog.ts`](src/db/catalog.ts).
- **Weak secrets stop the app.** Better Auth only warns about a guessable secret, so the app refuses to start with one. This has automated tests. See [`auth-secret.ts`](src/lib/auth-secret.ts).
- **Design lives in tokens.** Colors, type sizes, spacing and square corners are defined once. See [`globals.css`](src/app/globals.css).

## Built with Claude Code: what I learned

I directed Claude Code to write this project. I set the scope, chose the stack, reviewed plans and asked for changes. These are the practices I would reuse.

| Topic | What it does | How I used it |
| --- | --- | --- |
| [Context](#context-tell-the-agent-what-matters) | Decides what Claude knows | Project rules in markdown, and a cleared conversation between tasks |
| [Plan mode](#plan-mode-agree-before-building) | Keeps Claude from changing files until I approve a plan | The database move, the secret check and this README |
| [Permissions](#permissions-set-the-limits) | Control what Claude may do | Allow, ask and deny rules |
| [Skills](#skills-make-a-good-process-repeatable) | Package instructions for reuse | My own `build-ui` skill |
| [Subagents](#subagents-split-off-separate-work) | Hand a task to a separate agent | Not needed yet |

### Context: tell the agent what matters

Claude works from what is in its conversation, so I kept lasting facts in files and temporary ones out of the way. I used `/clear` between tasks so old details didn't affect new work, and `/context` to see what was taking up space.

| File | Purpose | Lesson |
| --- | --- | --- |
| [`CLAUDE.md`](CLAUDE.md) | Architecture, database and auth rules, read every session | Record decisions the code can't explain. Leave out commands that `package.json` already lists. |
| [`AGENTS.md`](AGENTS.md) | Generated by Next.js, imported by `CLAUDE.md` | Send the agent to the docs for the installed version, because its training may be out of date. |
| Known-gaps file (local) | Unfinished work and limits | Write gaps down when they are found, so "done" stays honest. |

### Plan mode: agree before building

In plan mode, Claude reads the code, asks questions and writes a plan, but can't edit the project until I approve it. I used it to move the catalog into Postgres, where a wrong schema would have been costly to undo. Small changes didn't need it.

### Permissions set the limits

[`.claude/settings.json`](.claude/settings.json) sorts actions into three groups:

| Rule | Applies to |
| --- | --- |
| Allow | Build, tests, type checking, `git status` and `git diff` |
| Ask | `git push` |
| Deny | Reading or editing `.env` files |

The deny rule matters most, because it keeps secrets out of the conversation. While this README was being written, it blocked a command that included an environment file.

### Skills make a good process repeatable

I wrote a `build-ui` skill that tells Claude to inspect the design system, reuse components, check responsive behavior and run the project checks. I used it for the New In and category pages, so I didn't have to repeat those instructions.

I also installed skill packs from [jsmastery-pro](https://github.com/jsmastery-pro/skills) (planning, building, testing and review) and [Better Auth](https://github.com/better-auth/skills) for later work. Skills are kept out of this repository.

### Subagents split off separate work

A subagent is a separate agent with its own context. It does one job and returns a summary, which suits large code searches, parallel research and reviews by an agent that didn't write the code.

I didn't use any here. The codebase is small enough for one conversation, and each subagent has to learn the project from scratch. I would add one to review the checkout code, where a fresh view is worth the extra cost.

### Plugins add tools

| Plugin | Role here |
| --- | --- |
| Chrome DevTools | Checked pages in a real browser, ran the Lighthouse audits and took these screenshots |
| Ponytail | Pushes for the smallest complete change |
| Vercel | Enabled for platform guidance; the project isn't deployed yet |
| Stripe | Enabled ahead of checkout; no payment code exists yet |

### The workflow matters most

1. Use plan mode before a change that is hard to undo.
2. State what is out of scope. The first schema covered only products, categories and stock.
3. Ask for one feature at a time.
4. Check the result in a browser, not just in the code.
5. Save lasting decisions to `CLAUDE.md`.

## Roadmap

1. **Checkout:** payments, orders and a final stock check
2. **Account recovery:** email verification and password reset
3. **Saved items:** a page listing what a shopper has saved
4. **Bags that follow the customer:** merge the guest bag into the account at sign-in
5. **Admin:** manage products and stock without touching the database
6. **Remaining pages:** the resort collection and the footer links
7. **Launch:** deployment, broader automated tests and monitoring

## Real-world uses

With checkout and the account work above, this could become:

- **A boutique's online store**, where a small, image-led catalog matters more than hundreds of filters
- **A starting point for client shops**, by changing the design tokens, brand copy and catalog
- **A custom storefront for an existing commerce system**, by replacing the catalog queries, which are kept in one file

## Run it locally

You need Node.js 24 or later, pnpm and a [Neon](https://neon.com) Postgres database.

1. Install the dependencies:

   ```bash
   git clone https://github.com/CJR225/maison-verre-ecommerce-demo.git
   cd maison-verre-ecommerce-demo
   pnpm install
   ```

2. Create `.env.local` with these values:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | Your Neon connection string |
   | `BETTER_AUTH_SECRET` | The output of `openssl rand -base64 32` |
   | `BETTER_AUTH_URL` | `http://localhost:3000` |

3. Create the tables and sample catalog, then start the site:

   ```bash
   pnpm db:migrate
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

Run the migrations before `pnpm build` too, because the build reads the catalog.

To check a change:

```bash
pnpm lint
pnpm typecheck
node --test src/lib/auth-secret.test.mjs
```

## Credits

Photography is from [Unsplash](https://unsplash.com). Any brands visible in the photos are not affiliated with this project.
