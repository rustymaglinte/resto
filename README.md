# Lutong Bahay

Website for Lutong Bahay, a Filipino home-cooking restaurant. The site is React, TypeScript and Vite; the API is Express on Node with Postgres (Drizzle ORM). In production one Docker container runs on Railway: the API serves the built site and `/api` together, with Railway's Postgres.

## Quick start

Requires Node 26 or later (see `.nvmrc`) and Docker (for the local database).

```bash
npm install
npm run db:up      # start Postgres in Docker (first time: also creates the test database)
npm run db:migrate # apply database migrations
npm run owner:create # once: create the owner account for /admin (asks for name, email, password)
npm run dev        # site on http://localhost:5173, API on :3000 (the site forwards /api to it)
npm run build      # type-check and build for production
npm run preview    # serve the production build locally (start the API too: npm run dev:api)
npm run check      # type-check + lint + tests (run before committing)
npm run lint       # ESLint only
npm test           # unit tests only (Vitest, no database needed)
npm run test:db    # API tests against the real test database (needs `npm run db:up`)
npm run db:generate # after editing apps/api/src/db/schema.ts: write a new migration
npm run db:down    # stop Postgres (data is kept in a Docker volume)
npm run docker:up  # run the production image locally on http://localhost:8080 (with Postgres)
```

## Editing content

All text lives in `apps/web/src/data/` and the restaurant details in `packages/shared/src/restaurant.ts` (shared with the API), so you never need to touch components:

| File | What's in it |
| --- | --- |
| `apps/web/src/data/site.ts` | **The live site's URL** (placeholder `https://lutongbahay.com`), used for social previews, canonical links and search data |
| `packages/shared/src/restaurant.ts` | Name, email, **phone, address, opening hours, social links** (placeholders, marked `PLACEHOLDER`) |
| `packages/shared/src/menu/` | The **starting menu**: each dish's text in both languages, signature flag, photo and placeholder price (`index.ts`). Used to fill the database; after that, dishes are managed in *Admin → Menu* |
| `apps/web/src/data/categories.ts` | Menu categories (order, names and intros in both languages); the id is the URL, e.g. `/menu/seafood` |
| `apps/web/src/data/content.ts` | Our Story and Our Dishes intro (in `fil` + `en`), Where to find us copy |

### Filipino / English

The site is in English by default, with a **EN / FIL** switch in the navbar. The visitor's choice is remembered in their browser.

Translated: the landing page (hero), every button outside the navbar, the dishes, and Our Story. Still English only: the navbar, the reservation form fields, the Location section text, the footer, and search-engine data (`StructuredData.tsx`).

- Dish text: edited in *Admin → Menu*, English and Filipino side by side. Story text: `apps/web/src/data/content.ts`.
- Hero, nav and button text: the `labels` object in `apps/web/src/i18n/labels.ts`.

When you change one language, update the other too. The navbar is not translated: it stays in English in both languages and switches to the hamburger menu below 960px wide.

Opening hours drive the footer, the Location section, search-engine data **and** the reservation time slots. Change them in one place.

## Pages

| URL | Page |
| --- | --- |
| `/` | Home: hero, Our Story, **signature dishes** (at most one per category, chosen in *Admin → Menu*), location |
| `/menu` | Category tiles |
| `/menu/<category>` | That category's dishes, with tabs to switch category |
| `/credits` | Photo credits for Creative Commons images (data: `apps/web/src/data/photo-credits.json`; required by the photos' licenses) |
| `/reservation/<code>` | A guest's booking status, looked up by the reference code they get after booking |
| `/admin` | Admin area (sign-in required, English only, hidden from search engines) |

To add a dish, use *Admin → Menu → Add dish* (owner): name, category, price, and the website text in English (Filipino optional; empty Filipino fields show the English). Add its photo in the same editor (JPEG, PNG or WebP up to 12 MB); until then the website shows a "photo coming soon" card. Dishes are never deleted, only taken off the menu, so past orders keep them.

## Tests

`npm test` runs the fast tests (no database or browser needed); `npm run test:db` runs the API tests against the real test database (start it with `npm run db:up`). CI runs both on every pull request.

| Where | What |
| --- | --- |
| `packages/shared/src/*.test.ts` | Shared rules: Manila time and slots, booking validation, status changes and the booking-time rule, reference codes, opening hours, money parsing, payment rules |
| `apps/web/src/data/data.test.ts` | Content checks for what ships with the site: category names and intros in both languages, a photo file and photo descriptions for every starting-menu dish, photo credits present and licensed (the starting menu's own text, prices and signature dishes are checked in `packages/shared/src/menu/menu.test.ts`) |
| `apps/api/src/*.test.ts`, `auth/gate.test.ts`, `reports/csv.test.ts` | API without a database: health, errors, env settings, security headers, serving the site, client IP behind a proxy, the auth endpoint allow-list, CSV escaping |
| `apps/api/src/**/*.db.test.ts` | API with Postgres: accounts and roles, reservations, menu prices, orders and payments, voids and refunds, reports and CSV totals |

## API

`apps/api` is an Express app. Node 26 runs its TypeScript files directly (type stripping), so there is no build step: relative imports end in `.ts`, and TS-only syntax such as `enum` is not allowed (`tsc` flags it).

| Endpoint | |
| --- | --- |
| `GET /api/health` | `200 {"status":"ok","db":"ok"}`, or `503` when the database is unreachable |
| `/api/auth/*` | Better Auth, limited to exactly four endpoints: `sign-in/email`, `sign-out`, `get-session`, `change-password` (allow-list in `apps/api/src/auth/gate.ts`; bodies over 16 KB are refused). Everything else Better Auth offers, including sign-up, renaming yourself and its admin API, is closed |
| `POST /api/reservations` | Public: book a table. Checked with the same rules as the form; saved as *pending*; returns the reference code. Rate-limited (10 per 10 min per IP) |
| `GET /api/reservations/:code` | Public: status page data (first name, date, time, guests, status; no contact details) |
| `/api/admin/reservations` | Owner and staff: pending list, bookings by date, status changes, internal notes, history (see `apps/api/src/reservations/routes.ts`) |
| `GET /api/menu` | Public: the website's menu: dishes on the menu and shown on the website, with prices, sold-out status and text in both languages |
| `/api/admin/menu` | Owner and staff: list dishes; staff mark sold out; owner adds dishes (`POST`), edits everything else (`PATCH /:id`) and uploads or removes photos (`PUT`/`DELETE /:id/photo`, the image as the request body) |
| `GET /api/photos/<id>.webp` | Public: an uploaded dish photo (cached for a year; a new upload gets a new URL) |
| `/api/admin/orders` | Owner and staff: POS orders, lines, payments, voids (see `apps/api/src/orders/routes.ts`) |
| `/api/admin/reports` | Owner only: sales summary and CSV exports |
| `/api/staff` | Owner only: list accounts, add staff, disable/enable, reset passwords (see `apps/api/src/routes/staff.ts`) |

Environment variables (an optional `apps/api/.env` is read in development):

| Variable | Default | |
| --- | --- | --- |
| `DATABASE_URL` | the Docker database (dev only) | **required** when `NODE_ENV=production` |
| `PORT` | `3000` | |
| `NODE_ENV` | `development` | `production` on Railway |
| `BETTER_AUTH_URL` | `http://localhost:5173` (dev only) | **required** in production: the public site URL, e.g. `https://lutongbahay.com` |
| `BETTER_AUTH_SECRET` | a fixed dev value | **required** in production: 32+ random characters (`openssl rand -base64 32`). Changing it signs everyone out |
| `TRUST_PROXY` | `1` in production, `0` otherwise | proxies in front of the app (Railway: 1); used to find visitors' real IPs for rate limiting |
| `MIGRATE_ON_START` | `true` in production, `false` otherwise | apply migrations and new dishes when the server starts |

The database schema is in `apps/api/src/db/schema.ts`; migrations are generated into `apps/api/drizzle/` and committed. Never edit a migration that has already been applied anywhere; generate a new one.

## Reservations

Every booking starts as **pending**. In *Admin → Reservations* (owner and staff), the *Pending* tab lists bookings waiting for a decision (ones whose date passed without an answer are listed apart, to decline or cancel; the guest's page then says the request wasn't confirmed), and *By day* shows one date with guests per time slot. From there:

```
pending ──► confirmed ──► completed
   │            ├──────► no-show
   ├──► declined └──────► cancelled
   └──► cancelled
```

Declined, cancelled, completed and no-show are final, so *completed* and *no-show* only become available once the booking's date and time have come. Every change is recorded with who made it (see *Show history*), and two admins acting on the same booking at once can't both succeed. Internal notes are never shown to guests. The rules live in `packages/shared/src/reservation.ts`, used by both the form and the API. Bookings are never deleted.

The site sends no emails: the team contacts guests by phone, and email on the form is optional.

## Menu prices, orders and reports

**Dishes** live in the database: price (integer centavos), availability and the website text. On startup and on `npm run db:migrate`, the starting menu (`packages/shared/src/menu/`) adds dishes that aren't in the database yet and fills in text for dishes that have none; nothing edited in the admin is ever overwritten. The public site loads the menu from `GET /api/menu`. In *Admin → Menu* the owner adds and edits dishes (text in both languages, category, price, minimum ₱0.01; to give something away, void its line with a reason), chooses each category's signature dish (picking a new one replaces the old), marks dishes POS only (not on the website, e.g. add-ons), and takes dishes off the menu; staff can mark a dish *sold out* for the day. Every change is logged. The public menu shows current prices.

**Photos** uploaded in the dish editor are stored in Postgres itself (`dish_photo`, `bytea`): the server turns each upload upright, crops it to the dish card's shape (710 × 650) around the most interesting part, strips its metadata (including GPS) and saves a compact WebP, usually 50–150 KB, so the table stays small and is backed up with the rest of the database. An uploaded photo takes precedence over one shipped with the site (`apps/web/src/assets/images/dishes/`); removing it falls back to the shipped one, or the placeholder. Uploaded photos are the restaurant's own, so they need no entry on the credits page.

**Orders** (*Admin → Orders*, owner and staff) work like a simple POS: open a dine-in (optional table) or takeout order, tap dishes to add them, adjust quantities, then take payment. Each line keeps the name and price it had when ordered, so later price changes never rewrite past orders. Payment methods: cash (with change), card, GCash, Maya, bank transfer; a bill can be split across several, and the payments must add up to the total exactly. Paid orders can't be edited. Limits: 99 of a dish per line, ₱1,000,000 per line and ₱10,000,000 per order (start a second order beyond that).

**Voids** need a reason. Staff can void an unpaid order; only the owner can void a paid one, which is a **refund**. Nothing is ever deleted.

**Audit log**: price changes, every line added, changed or removed, payments and voids are recorded with who and when (shown under *History* on each order; stored in the `audit_log` table).

**Reports** (*Admin → Reports*, owner only) show sales, refunds and **net = sales − refunds** for a date range: in total, by day, by payment method and by dish. Days are Philippine time. A sale counts on the day the order was paid; a refund counts on the day it was voided, so **a day's figures never change once it's over** (refunding on Dec 15 an order paid on Dec 1 leaves Dec 1 as it was and shows −amount on Dec 15). Refunds are assumed to go back the way the order was paid.

Two CSV downloads for the accountant, where summing any amount column gives the report's net figure:
- **Sales & refunds**: one row per event (`sale` on the paid day, `refund` with negative amounts on the void day), with the amount per payment method.
- **Dish lines**: one row per order line of each sale or refund (refund rows negative).

Tax, official receipts and discounts are handled in a separate system.

## Admin accounts

Two roles (`packages/shared/src/roles.ts`):

- **Owner**: the restaurant owner. There is exactly one; the database refuses a second. Manages staff accounts under *Admin → Staff*.
- **Staff**: everyday admin work. Cannot see or change accounts.

Nobody can sign up. The owner account is created on the server with `npm run owner:create`; staff accounts are created by the owner, who shares a temporary password that staff change under *My account*. Accounts are never deleted, only disabled (which signs them out at once), so records like orders always keep their author.

If the owner forgets their password, reset it on the server with `npm run owner:reset-password` (on Railway: `railway ssh`, then run it there). Sign-in is limited to 5 attempts per minute per IP address.

Known limits of the rate limiting: counts are per IP (no per-account lockout) and kept in memory, so they reset on redeploy and are per instance. They rely on `TRUST_PROXY` matching the number of proxies in front of the app (Railway: 1). If sign-ins from different people start getting "Too many attempts" together, every visitor is being seen as the proxy's address: check `TRUST_PROXY`.

## Security headers and caching

`apps/api/src/web.ts` sets the Content-Security-Policy, frame protection, referrer policy, permissions policy and (on HTTPS) HSTS for every response, gzips responses, and lets browsers cache the build's fingerprinted `/assets/*` files for a year. If you add a new third-party service (analytics, a booking widget, another map provider), add its domain to the CSP there or the browser will block it.

## Deploying (Railway)

The `Dockerfile` builds one image: the site is built into `apps/web/dist`, and the API serves it alongside `/api`. On every start the app applies database migrations and adds any new dishes, then starts serving; if a migration fails, the new version doesn't go live. `railway.json` tells Railway to build the Dockerfile and to wait for `/api/health` before switching traffic.

**First-time setup**

1. In Railway, create a project from this GitHub repo (it picks up `railway.json`), and add a **PostgreSQL** database to the project.
2. On the app service, set these variables:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (reference to the Railway database) |
   | `BETTER_AUTH_URL` | the public URL, e.g. `https://lutongbahay.com` (or the `*.up.railway.app` domain at first) |
   | `BETTER_AUTH_SECRET` | output of `openssl rand -base64 32`; keep it secret, and don't change it casually (signs everyone out) |

   `NODE_ENV=production` is already set in the image; Railway provides `PORT`. `TRUST_PROXY` defaults to `1` in production (Railway's proxy), so rate limits see each visitor's real IP.
3. Under *Settings → Networking*, generate a domain (or add your own) and make sure it matches `BETTER_AUTH_URL`. Also update `apps/web/src/data/site.ts` to the same URL (used for social previews and search data).
4. After the first deploy, create the owner account in the running container: `railway ssh`, then `node apps/api/src/cli/owner.ts create`.

**Every deploy** after that is a push to the branch Railway watches. GitHub Actions (`.github/workflows/ci.yml`) runs the checks, the database tests and a Docker build on every pull request and push to `main`. CI doesn't stop a deploy by itself: in Railway, turn on **Wait for CI** for the service so a push only deploys after CI passes. Dependabot (`.github/dependabot.yml`) opens weekly update pull requests for packages, GitHub Actions and the Node image.

**Backups**: turn on backups for the Postgres service in Railway. The orders in it are your accounting records.

To try the production image locally: `npm run docker:up` (site and API on http://localhost:8080, using the Docker Postgres), then `docker compose exec app node apps/api/src/cli/owner.ts create`. `npm run db:down` stops it.

## How it works

- **Dine with us / Reserve a table**: opens a reservation form that checks the input (no past dates, no closed days, times only within opening hours and before last seating). On submit the booking is saved as *pending* and the guest gets a reference code and a status page. Staff confirm it in the admin area (usually after calling the guest), and the status page updates.
- **Contact Us**: opens a plain email to `hello@lutongbahay.com`.
- **More About Us**: opens a pop-up with the full story.
- **More on this Dish**: opens a pop-up with the longer description and ingredients.
- **Map**: a Google Maps embed built from the address in `packages/shared/src/restaurant.ts`, so no API key is needed.

## Project structure

An npm workspaces monorepo. Run every `npm` command from the repository root.

```
apps/web/                    the React site (Vite)
  design/                    Figma export, palette and original PNGs (not shipped)
    source-images/           original image exports
  scripts/process-images.mjs PNG → WebP pipeline (crops the baked-in dish shadows)
  public/                    favicon, social share image
  src/
    assets/images/           optimized WebP images (generated, do not hand-edit)
      hero/ story/ dishes/
    components/              one component plus its CSS module per section
    admin/                   the admin area (/admin), loaded only when visited
      order/                 the POS order screen's parts (menu picker, bill, payment, void)
      useApi.ts              how every admin screen loads data (fresh, never stale)
    data/                    all editable content (except restaurant details)
    hooks/useReveal.ts       scroll-in animation
    styles/                  tokens.css (palette, type, spacing) and global.css
apps/api/                    the Express API (runs TypeScript directly on Node)
  src/app.ts                 builds the app (routes, error handling); src/index.ts starts it
  src/auth/                  Better Auth setup, roles, sign-in guards, account helpers
  src/cli/owner.ts           owner:create / owner:reset-password commands
  src/reservations/          booking, status changes and their routes
  src/menu/                  prices, sold-out, starting-menu seeding
  src/orders/                POS orders, payments, voids
  src/reports/               sales report and CSV exports
  src/audit.ts               audit log writer
  src/result.ts              the `Refusal` shape business logic returns instead of throwing
  src/validation.ts          request validation helpers (bodies, dates, ids)
  src/routes/                API routes (health, staff)
  src/db/                    schema, connection, migration runner
  drizzle/                   generated SQL migrations (commit these)
  src/web.ts                 production: serves the built site, security headers
docker-compose.yml           local Postgres (+ the production image with --profile app)
Dockerfile                   production image (Railway builds this)
railway.json                 Railway build and health-check settings
.github/workflows/ci.yml     checks and tests on every pull request
.github/dependabot.yml       weekly dependency update pull requests
tsconfig.base.json           TypeScript settings every workspace shares
packages/shared/             code used by both the site and the API
  src/restaurant.ts          name, contact details, opening hours
  src/reservation.ts         reservation rules (slots, validation, statuses)
  src/orders.ts              order and payment rules
  src/money.ts               peso formatting and parsing (centavos)
  src/menu/                  starting menu: dish text (both languages) and placeholder prices; rules.ts: shared dish helpers
  src/api.ts                 shapes of the API's JSON responses (used by both sides)
  src/reports.ts             the sales report's shape
```

Import shared code by package name, e.g. `import { restaurant } from '@lutong-bahay/shared/restaurant'`. The package is plain TypeScript source with no build step, and it must not use browser- or Vite-only APIs because the API will run it in Node too.

## Adding or replacing images

**Dish photos are normally uploaded in *Admin → Menu*** (stored in the database; see *Menu prices, orders and reports*). The steps below are for the site's own images (hero, story) and for photos shipped with the site for starting-menu dishes.

1. Drop the PNG into `apps/web/design/source-images/` (dish photos use the same 372×342 Figma export with the shadow baked in).
2. If it's a new dish, add its name to the list in `apps/web/scripts/process-images.mjs`.
3. Run `npm run images`, which writes WebP files into `apps/web/src/assets/images/`.
4. For a starting-menu dish, the photo is matched by its id, or by `photo` in its entry in `packages/shared/src/menu/`. Dishes added in the admin get their photo by upload instead.

Higher-resolution sources (about 710px wide for dishes) will look sharper on retina screens. The script handles any size.

## Palette

| Token | Hex | Used for |
| --- | --- | --- |
| `--olive` | `#8d961a` | accents, hover |
| `--leaf` | `#679027` | secondary accent |
| `--green` | `#446d09` | page background |
| `--forest` | `#314407` | panels, footer, photo shadows |

Fonts: **Great Vibes** (logo, dish names) and **Lato** (everything else), loaded from Google Fonts.
