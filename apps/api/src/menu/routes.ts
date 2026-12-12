import express, { Router } from 'express';
import { z } from 'zod';
import { CATEGORY_IDS } from '@lutong-bahay/shared/categories';
import { DISH_LIMITS as L } from '@lutong-bahay/shared/menu';
import { MAX_AMOUNT } from '@lutong-bahay/shared/money';
import type { Role } from '@lutong-bahay/shared/roles';
import type { Auth } from '../auth/auth.ts';
import { requireAuth, requireRole, sessionOf } from '../auth/middleware.ts';
import type { Db } from '../db/client.ts';
import { parseBody } from '../validation.ts';
import { createDish, dishView, findDish, listMenu, menuView, publicMenu, updateMenuItem } from './menu.ts';
import { getPhoto, PHOTO_TYPES, PHOTO_UPLOAD_MAX, removeDishPhoto, setDishPhoto } from './photos.ts';
import { isUuid } from '../validation.ts';

/** GET /api/photos/<id>.webp: an uploaded dish photo. Each upload has its own URL, so it's cached for a year. */
export function photosRouter(db: Db): Router {
  const router = Router();
  router.get('/:file', async (req, res) => {
    const id = req.params.file.replace(/\.webp$/, '');
    const photo = isUuid(id) && req.params.file.endsWith('.webp') ? await getPhoto(db, id) : undefined;
    if (!photo) {
      res.status(404).json({ error: 'Photo not found.' });
      return;
    }
    // Browsers keep it for a year (a new upload gets a new URL); `private` keeps shared caches from
    // holding on to a photo the owner has removed.
    res.set({ 'Content-Type': photo.contentType, 'Cache-Control': 'private, max-age=31536000, immutable' });
    res.send(photo.data);
  });
  return router;
}

/** GET /api/menu: the website's menu (dishes on the menu and shown on the website), with prices and text. */
export function publicMenuRouter(db: Db): Router {
  const router = Router();
  router.get('/', async (_req, res) => {
    // Short cache: menu changes show up within a minute.
    res.set('Cache-Control', 'public, max-age=60');
    res.json({ dishes: await publicMenu(db) });
  });
  return router;
}

// ─── Validation ────────────────────────────────────────────────────────────────────────────

/** Control characters (e.g. NUL, which Postgres refuses) are removed; line breaks and tabs are kept. */
// eslint-disable-next-line no-control-regex -- matching control characters is the point
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const text = (max: number, message = `Keep this under ${max} characters.`) =>
  z
    .string()
    .transform((s) => s.replace(CONTROL, '').trim())
    .pipe(z.string().max(max, message));
const paragraphs = z
  .array(text(L.paragraph, `Each paragraph can be at most ${L.paragraph} characters.`).pipe(z.string().min(1)))
  .max(L.storyParagraphs, `At most ${L.storyParagraphs} paragraphs.`);
const ingredients = z
  .array(text(L.ingredient, `Each ingredient can be at most ${L.ingredient} characters (one per line).`).pipe(z.string().min(1)))
  .max(L.ingredients, `At most ${L.ingredients} ingredients.`);

const englishCopy = z.object({
  alt: text(L.alt).default(''),
  summary: text(L.summary).pipe(z.string().min(L.summaryMin, `Write at least ${L.summaryMin} characters.`)),
  story: paragraphs.default([]),
  ingredients: ingredients.min(1, 'List at least one ingredient.'),
  pairsWith: text(L.pairsWith).default(''),
});
/** Filipino is optional, field by field: anything left empty shows the English text. */
const filipinoCopy = z
  .object({ alt: text(L.alt), summary: text(L.summary), story: paragraphs, ingredients, pairsWith: text(L.pairsWith) })
  .partial()
  .nullable()
  .default(null);
const copySchema = z.object({ en: englishCopy, fil: filipinoCopy });

const price = z.number().int().min(1, 'The price must be at least ₱0.01.').max(MAX_AMOUNT);
/** A dish's fields with no defaults, so a partial update only contains what was actually sent. */
const dishFields = z.object({
  name: text(L.name).pipe(z.string().min(2, 'Name must be at least 2 characters.')),
  category: z.enum(CATEGORY_IDS),
  // At least ₱0.01: a ₱0 order can't be paid. Give something away by voiding its line instead (logged).
  priceCentavos: price,
  showOnWebsite: z.boolean(),
  signature: z.boolean(),
  copy: copySchema,
});
/** A new dish: shown on the website and not the signature dish unless said otherwise. */
const newDishSchema = dishFields.extend({ showOnWebsite: z.boolean().default(true), signature: z.boolean().default(false) });
const changesSchema = dishFields
  .extend({ available: z.boolean(), active: z.boolean() })
  .partial()
  .refine((c) => Object.keys(c).length > 0, 'Nothing to change.');

/** Fields staff may change; everything else on a dish is the owner's. */
const STAFF_FIELDS = new Set(['available']);

/**
 * Admin menu:
 *   GET   /api/admin/menu        every dish, including ones taken off the menu (list view)
 *   GET   /api/admin/menu/:id    one dish with its website text (editor)
 *   POST  /api/admin/menu        add a dish (owner)          { name, category, priceCentavos, showOnWebsite?, signature?, copy }
 *   PATCH /api/admin/menu/:id    change a dish               any of the above, plus { available, active }
 *   PUT   /api/admin/menu/:id/photo    upload a photo (owner): the image file as the request body
 *   DELETE /api/admin/menu/:id/photo   remove the uploaded photo (owner)
 * Staff may only mark dishes sold out / available; prices, text and the menu itself are the owner's.
 */
export function adminMenuRouter(auth: Auth, db: Db): Router {
  const router = Router();
  router.use(requireAuth(auth), requireRole('owner', 'staff'));
  router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  router.get('/', async (_req, res) => {
    res.json({ items: (await listMenu(db)).map(menuView) });
  });

  router.get('/:id', async (req, res) => {
    const dish = await findDish(db, req.params.id);
    if (!dish) {
      res.status(404).json({ error: 'Dish not found.' });
      return;
    }
    res.json({ dish: dishView(dish) });
  });

  router.post('/', requireRole('owner'), async (req, res) => {
    const fields = parseBody(newDishSchema, req.body, res);
    if (!fields) return;
    const dish = await createDish(db, fields, sessionOf(res).user.id);
    res.status(201).json({ dish: dishView(dish) });
  });

  router.patch('/:id', async (req, res) => {
    const changes = parseBody(changesSchema, req.body, res);
    if (!changes) return;
    const { user } = sessionOf(res);
    if (user.role !== ('owner' satisfies Role) && Object.keys(changes).some((k) => !STAFF_FIELDS.has(k))) {
      res.status(403).json({ error: 'Only the owner can change prices, dish details or the menu.' });
      return;
    }
    const result = await updateMenuItem(db, req.params.id, changes, user.id);
    if ('ok' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ item: menuView(result), dish: dishView(result) });
  });

  // The photo is sent as the raw request body (Content-Type: image/jpeg, …), so no multipart parsing.
  const rawPhoto = express.raw({ type: PHOTO_TYPES, limit: PHOTO_UPLOAD_MAX });
  router.put('/:id/photo', requireRole('owner'), rawPhoto, async (req, res) => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      res.status(400).json({ error: 'Choose a photo: a JPEG, PNG or WebP image.' });
      return;
    }
    const result = await setDishPhoto(db, req.params.id, req.body, sessionOf(res).user.id);
    if ('ok' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ dish: dishView(result) });
  });

  router.delete('/:id/photo', requireRole('owner'), async (req, res) => {
    const result = await removeDishPhoto(db, req.params.id, sessionOf(res).user.id);
    if ('ok' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ dish: dishView(result) });
  });

  return router;
}
