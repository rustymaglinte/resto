# Lutong Bahay

Website for Lutong Bahay, a Filipino home-cooking restaurant. Built with React, TypeScript and Vite, and deployed to Cloudflare Workers as a static site.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and build for production
npm run preview    # serve the production build locally
npm run check      # type-check + lint + tests (run before committing)
npm run lint       # ESLint only
npm test           # unit tests only (Vitest)
npm run deploy     # check, then build and deploy to Cloudflare (run `npx cf login` once first)
```

## Editing content

All text and restaurant details live in `src/data/`, so you never need to touch components:

| File | What's in it |
| --- | --- |
| `src/data/site.ts` | **The live site's URL** (placeholder `https://lutongbahay.com`), used for social previews, canonical links and search data |
| `src/data/restaurant.ts` | Name, email, **phone, address, opening hours, social links** (placeholders, marked `PLACEHOLDER`) |
| `src/data/dishes/<category>.ts` | The dishes of each category (e.g. `seafood.ts`): name, `signature` flag, and a `fil` + `en` copy of each summary, story, ingredients and "best enjoyed with" |
| `src/data/categories.ts` | Menu categories (order, names and intros in both languages); the id is the URL, e.g. `/menu/seafood` |
| `src/data/content.ts` | Our Story and Our Dishes intro (in `fil` + `en`), Where to find us copy |

### Filipino / English

The site is in English by default, with a **EN / FIL** switch in the navbar. The visitor's choice is remembered in their browser.

Translated: the landing page (hero), every button outside the navbar, the dishes, and Our Story. Still English only: the navbar, the reservation form fields, the Location section text, the footer, and search-engine data (`StructuredData.tsx`).

- Dish and story text: `fil` and `en` versions side by side in `src/data/dishes/` and `src/data/content.ts`.
- Hero, nav and button text: the `labels` object in `src/i18n/labels.ts`.

When you change one language, update the other too. The navbar is not translated: it stays in English in both languages and switches to the hamburger menu below 960px wide.

Opening hours drive the footer, the Location section, search-engine data **and** the reservation time slots. Change them in one place.

## Pages

| URL | Page |
| --- | --- |
| `/` | Home: hero, Our Story, **signature dishes** (one per category, marked `signature: true`), location |
| `/menu` | Category tiles |
| `/menu/<category>` | That category's dishes, with tabs to switch category |
| `/credits` | Photo credits for Creative Commons images |

To add a dish: add an entry to its category file in `src/data/dishes/`, and put its photo at `src/assets/images/dishes/<id>.webp` (photos are matched by id automatically; dishes without a photo show a placeholder). Keep exactly one `signature: true` per category; `npm test` checks this (and that every dish has a photo).

## Tests

`npm test` runs fast unit tests (no browser needed):

- `src/lib/reservation.test.ts`: reservation rules (Manila time, slots, validation, the email it builds).
- `src/data/data.test.ts`: content checks that catch silent mistakes, such as a typo in the opening hours, a category with zero or two signature dishes, a dish missing its photo or a translation, or a photo credit with a disallowed license.

## Security headers and caching

`public/_headers` sets the Content-Security-Policy, frame protection, referrer policy and HSTS for every page, and lets browsers cache the build's fingerprinted `/assets/*` files for a year. If you add a new third-party service (analytics, a booking widget, another map provider), add its domain to the CSP there or the browser will block it.

## How it works

- **Dine with us / Reserve a table**: opens a reservation form that checks the input (no past dates, no closed days, times only within opening hours and before last seating). On submit it opens the guest's email app with a pre-filled email to `hello@lutongbahay.com`.
- **Contact Us**: opens a plain email to `hello@lutongbahay.com`.
- **More About Us**: opens a pop-up with the full story.
- **More on this Dish**: opens a pop-up with the longer description and ingredients.
- **Map**: a Google Maps embed built from the address in `restaurant.ts`, so no API key is needed.

## Project structure

```
design/                 Figma export, palette and original PNGs (not shipped)
  source-images/        original image exports
scripts/process-images.mjs   PNG → WebP pipeline (crops the baked-in dish shadows)
public/                 favicon, social share image
src/
  assets/images/        optimized WebP images (generated, do not hand-edit)
    hero/ story/ dishes/
  components/           one component plus its CSS module per section
  data/                 all editable content
  hooks/useReveal.ts    scroll-in animation
  styles/               tokens.css (palette, type, spacing) and global.css
cloudflare.config.ts    Cloudflare Worker config (static assets, SPA fallback)
```

## Adding or replacing images

1. Drop the PNG into `design/source-images/` (dish photos use the same 372×342 Figma export with the shadow baked in).
2. If it's a new dish, add its name to the list in `scripts/process-images.mjs`.
3. Run `npm run images`, which writes WebP files into `src/assets/images/`.
4. For a new dish, add its entry to the right file in `src/data/dishes/` (the photo is matched by id).

Higher-resolution sources (about 710px wide for dishes) will look sharper on retina screens. The script handles any size.

## Palette

| Token | Hex | Used for |
| --- | --- | --- |
| `--olive` | `#8d961a` | accents, hover |
| `--leaf` | `#679027` | secondary accent |
| `--green` | `#446d09` | page background |
| `--forest` | `#314407` | panels, footer, photo shadows |

Fonts: **Great Vibes** (logo, dish names) and **Lato** (everything else), loaded from Google Fonts.
