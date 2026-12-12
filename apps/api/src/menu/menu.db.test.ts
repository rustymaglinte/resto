// Runs against a real Postgres: `npm run db:up`, then `npm run test:db`.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { and, eq, sql } from 'drizzle-orm';
import type { AdminDish, PublicDish } from '@lutong-bahay/shared/api';
import { createOwner } from '../auth/accounts.ts';
import sharp from 'sharp';
import { auditLog, dishPhoto, menuItem } from '../db/schema.ts';
import { dbApp, resetAuthTables, resetOrders, signedIn, SITE_URL } from '../test/helpers.ts';
import { seedMenu } from './menu.ts';

const { app, db, auth, close } = dbApp();
afterAll(close);

const OWNER = { name: 'Maria Santos', email: 'owner@lutongbahay.test', password: 'owner-password-123' };
const STAFF = { name: 'Juan Dela Cruz', email: 'juan@lutongbahay.test', password: 'staff-password-123' };
type Agent = Awaited<ReturnType<typeof signedIn>>;
let owner: Agent;
let staff: Agent;

beforeAll(async () => {
  await resetAuthTables(db);
  await createOwner(auth, db, OWNER);
  owner = await signedIn(app, OWNER.email, OWNER.password);
  await owner.post('/api/staff').set('Origin', SITE_URL).send(STAFF).expect(201);
  staff = await signedIn(app, STAFF.email, STAFF.password);
});
beforeEach(() => resetOrders(db)); // also resets the menu to the starting menu

const patch = (agent: Agent, path: string, body: object) => agent.patch(path).set('Origin', SITE_URL).send(body);
const publicMenu = async () => (await request(app).get('/api/menu')).body.dishes as PublicDish[];
const find = <T extends { id: string }>(dishes: T[], id: string) => dishes.find((d) => d.id === id);

const NEW_DISH = {
  name: 'Sinigang na Hipon',
  category: 'seafood',
  priceCentavos: 52500,
  copy: {
    en: {
      summary: 'Tiger prawns in a tamarind broth with radish, kangkong and long beans.',
      story: ['A Friday favourite.'],
      ingredients: ['Tiger prawns', 'Tamarind', 'Kangkong'],
      pairsWith: 'Steamed rice and fish sauce with chili.',
    },
  },
};

describe('public menu', () => {
  it('lists the starting menu with prices and website text', async () => {
    const dishes = await publicMenu();
    expect(dishes).toHaveLength(37);
    const adobo = find(dishes, 'adobo') as PublicDish;
    expect(adobo).toMatchObject({ name: 'Classic Adobo', category: 'pork', priceCentavos: 34500, available: true, signature: false, photo: 'adobo' });
    expect(find(dishes, 'pork-sisig')?.signature).toBe(true); // the pork signature dish
    expect(adobo.copy.en.summary.length).toBeGreaterThan(40);
    expect(adobo.copy.fil?.summary?.length).toBeGreaterThan(40);
    expect(dishes.filter((d) => d.signature)).toHaveLength(8); // one per category
  });

  it('leaves out dishes taken off the menu or hidden from the website', async () => {
    await patch(owner, '/api/admin/menu/turon', { active: false }).expect(200);
    await patch(owner, '/api/admin/menu/salabat', { showOnWebsite: false }).expect(200);
    const dishes = await publicMenu();
    expect(find(dishes, 'turon')).toBeUndefined();
    expect(find(dishes, 'salabat')).toBeUndefined();
    // Hidden from the website is still orderable in the POS.
    const order = (await staff.post('/api/admin/orders').set('Origin', SITE_URL).send({ type: 'takeout' })).body.order;
    expect((await staff.post(`/api/admin/orders/${order.id}/items`).set('Origin', SITE_URL).send({ menuItemId: 'salabat' })).status).toBe(200);
  });
});

describe('starting menu', () => {
  it('never overwrites prices or text edited in the admin', async () => {
    await patch(owner, '/api/admin/menu/adobo', { priceCentavos: 39900, name: 'Adobo ni Lola' }).expect(200);
    expect(await seedMenu(db)).toEqual({ added: 0, filled: 0 });
    expect(find(await publicMenu(), 'adobo')).toMatchObject({ priceCentavos: 39900, name: 'Adobo ni Lola' });
  });

  it("keeps the owner's signature choices, including moving a signature dish and choosing none", async () => {
    // Pork Sisig moves to Beef (which keeps Kare-Kare as its signature), so Pork has none.
    await patch(owner, '/api/admin/menu/pork-sisig', { category: 'beef', signature: false }).expect(200);
    // The owner also chooses no signature dish for Desserts.
    await patch(owner, '/api/admin/menu/halo-halo', { signature: false }).expect(200);
    await expect(seedMenu(db)).resolves.toEqual({ added: 0, filled: 0 }); // used to crash startup here
    const dishes = await publicMenu();
    expect(find(dishes, 'pork-sisig')).toMatchObject({ category: 'beef', signature: false });
    expect(find(dishes, 'beef-kare-kare')?.signature).toBe(true);
    expect(dishes.filter((d) => d.category === 'desserts' && d.signature)).toEqual([]);
  });

  it('fills in text for dishes that only had a price (databases from before dishes had content)', async () => {
    await db.execute(sql`update ${menuItem} set copy = null, photo = null, signature = false`);
    expect(find(await publicMenu(), 'adobo')).toBeUndefined(); // no text yet → not on the website
    expect(await seedMenu(db)).toEqual({ added: 0, filled: 37 });
    expect(find(await publicMenu(), 'pork-sisig')).toMatchObject({ photo: 'pork-sisig', signature: true });
  });
});

describe('admin: prices and sold out', () => {
  it('lets only the owner change prices, and logs every change', async () => {
    expect((await patch(staff, '/api/admin/menu/pork-sisig', { priceCentavos: 1 })).status).toBe(403);
    const res = await patch(owner, '/api/admin/menu/pork-sisig', { priceCentavos: 36500 });
    expect(res.body.item.priceCentavos).toBe(36500);
    expect(res.body.item.signature).toBe(true); // untouched fields stay as they were
    const [entry] = await db.select().from(auditLog).where(and(eq(auditLog.action, 'menu.update'), eq(auditLog.entityId, 'pork-sisig')));
    expect(entry.details).toEqual({ priceCentavos: { from: 32500, to: 36500 } });
  });

  it('lets staff mark dishes sold out, and nothing else', async () => {
    expect((await patch(staff, '/api/admin/menu/halo-halo', { available: false })).status).toBe(200);
    expect(find(await publicMenu(), 'halo-halo')?.available).toBe(false);
    for (const change of [{ active: false }, { name: 'Turon Special' }, { showOnWebsite: false }, { signature: true }]) {
      expect((await patch(staff, '/api/admin/menu/turon', change)).status, JSON.stringify(change)).toBe(403);
    }
  });

  it('validates changes', async () => {
    expect((await patch(owner, '/api/admin/menu/adobo', { priceCentavos: 0 })).status).toBe(400); // a ₱0 order couldn't be paid
    expect((await patch(owner, '/api/admin/menu/adobo', { priceCentavos: 345.5 })).status).toBe(400);
    expect((await patch(owner, '/api/admin/menu/adobo', {})).status).toBe(400);
    expect((await patch(owner, '/api/admin/menu/adobo', { category: 'pizza' })).status).toBe(400);
    expect((await patch(owner, '/api/admin/menu/nope', { available: true })).status).toBe(404);
  });
});

describe('admin: adding and editing dishes', () => {
  it('lets the owner add a dish, which appears in the POS and on the website', async () => {
    const res = await owner.post('/api/admin/menu').set('Origin', SITE_URL).send(NEW_DISH);
    expect(res.status).toBe(201);
    const dish = res.body.dish as AdminDish;
    expect(dish).toMatchObject({ id: 'sinigang-na-hipon', showOnWebsite: true, signature: false, photo: null, hasCopy: true, hasFilipino: false });

    const onSite = find(await publicMenu(), 'sinigang-na-hipon') as PublicDish;
    expect(onSite).toMatchObject({ name: 'Sinigang na Hipon', priceCentavos: 52500, photo: null });
    expect(onSite.copy.fil).toBeNull(); // the site shows English until Filipino is written

    const order = (await staff.post('/api/admin/orders').set('Origin', SITE_URL).send({ type: 'takeout' })).body.order;
    const added = await staff.post(`/api/admin/orders/${order.id}/items`).set('Origin', SITE_URL).send({ menuItemId: 'sinigang-na-hipon' });
    expect(added.body.order.totalCentavos).toBe(52500);

    const [entry] = await db.select().from(auditLog).where(and(eq(auditLog.action, 'menu.create'), eq(auditLog.entityId, 'sinigang-na-hipon')));
    expect(entry.details).toMatchObject({ name: 'Sinigang na Hipon', priceCentavos: 52500 });
  });

  it('gives a dish with a taken name its own id', async () => {
    const res = await owner.post('/api/admin/menu').set('Origin', SITE_URL).send({ ...NEW_DISH, name: 'Classic Adobo', category: 'pork' });
    expect(res.body.dish.id).toBe('classic-adobo');
    const again = await owner.post('/api/admin/menu').set('Origin', SITE_URL).send({ ...NEW_DISH, name: 'Classic Adobo', category: 'pork' });
    expect(again.body.dish.id).toBe('classic-adobo-2');
  });

  it('is owner only, and validated', async () => {
    expect((await staff.post('/api/admin/menu').set('Origin', SITE_URL).send(NEW_DISH)).status).toBe(403);
    const bad = await owner
      .post('/api/admin/menu')
      .set('Origin', SITE_URL)
      .send({ ...NEW_DISH, name: 'X', priceCentavos: 0, copy: { en: { summary: 'Too short', ingredients: [] } } });
    expect(bad.status).toBe(400);
    expect(Object.keys(bad.body.fields).sort()).toEqual(['copy.en.ingredients', 'copy.en.summary', 'name', 'priceCentavos']);
  });

  it('moves the signature: a new signature dish replaces the old one in its category', async () => {
    const res = await owner.post('/api/admin/menu').set('Origin', SITE_URL).send({ ...NEW_DISH, signature: true });
    expect(res.status).toBe(201);
    const seafood = (await publicMenu()).filter((d) => d.category === 'seafood' && d.signature).map((d) => d.id);
    expect(seafood).toEqual(['sinigang-na-hipon']); // bangus-sinigang was the signature before

    // Moving a signature dish to another category takes over that category's signature too.
    await patch(owner, '/api/admin/menu/sinigang-na-hipon', { category: 'pork' }).expect(200);
    const signatures = (await publicMenu()).filter((d) => d.signature);
    expect(signatures.filter((d) => d.category === 'pork').map((d) => d.id)).toEqual(['sinigang-na-hipon']);
    expect(signatures.filter((d) => d.category === 'seafood')).toEqual([]);
  });

  it('edits text in both languages and returns it to the editor', async () => {
    const copy = { ...NEW_DISH.copy, fil: { summary: 'Sugpo sa maasim na sabaw ng sampalok, may labanos at kangkong.' } };
    await patch(owner, '/api/admin/menu/beef-bulalo', { copy }).expect(200);
    const dish = (await owner.get('/api/admin/menu/beef-bulalo')).body.dish as AdminDish;
    expect(dish.copy?.fil?.summary).toMatch(/^Sugpo/);
    expect(dish.hasFilipino).toBe(true);
    expect((await owner.get('/api/admin/menu/nope')).status).toBe(404);
  });
});

describe('admin: concurrent and unusual input', () => {
  it('handles two signature changes in one category at once without an error', async () => {
    const results = await Promise.all(
      ['adobo', 'lechon-kawali', 'pork-dinuguan'].map((id) => patch(owner, `/api/admin/menu/${id}`, { signature: true })),
    );
    expect(results.map((r) => r.status)).toEqual([200, 200, 200]);
    expect((await publicMenu()).filter((d) => d.category === 'pork' && d.signature)).toHaveLength(1);
  });

  it('gives two same-named dishes created at once different ids', async () => {
    const results = await Promise.all([1, 2].map(() => owner.post('/api/admin/menu').set('Origin', SITE_URL).send(NEW_DISH)));
    expect(results.map((r) => r.status)).toEqual([201, 201]);
    expect(results.map((r) => r.body.dish.id).sort()).toEqual(['sinigang-na-hipon', 'sinigang-na-hipon-2']);
  });

  it('removes control characters such as NUL instead of failing', async () => {
    const res = await patch(owner, '/api/admin/menu/turon', { name: 'Turon\u0000 Special' });
    expect(res.status).toBe(200);
    expect(res.body.item.name).toBe('Turon Special');
  });

  it('explains length errors per paragraph and ingredient', async () => {
    const copy = { en: { ...NEW_DISH.copy.en, story: ['ok', 'x'.repeat(1300)], ingredients: ['Prawns', 'y'.repeat(70)] } };
    const res = await owner.post('/api/admin/menu').set('Origin', SITE_URL).send({ ...NEW_DISH, copy });
    expect(res.body.fields).toMatchObject({
      'copy.en.story.1': 'Each paragraph can be at most 1200 characters.',
      'copy.en.ingredients.1': 'Each ingredient can be at most 60 characters (one per line).',
    });
  });
});

describe('admin: dish photos (stored in the database)', () => {
  /** A real photo-sized JPEG, generated for the test. */
  const jpeg = (color = '#c0392b') =>
    sharp({ create: { width: 2400, height: 1600, channels: 3, background: color } }).jpeg({ quality: 90 }).toBuffer();
  const upload = (agent: Agent, id: string, body: Buffer, type = 'image/jpeg') =>
    agent.put(`/api/admin/menu/${id}/photo`).set('Origin', SITE_URL).set('Content-Type', type).send(body);

  it('stores an upload as a compact WebP cropped to the dish card, and serves it with long caching', async () => {
    const original = await jpeg();
    const res = await upload(owner, 'beef-tapa', original);
    expect(res.status).toBe(200);
    const url = res.body.dish.photoUrl as string;
    expect(url).toMatch(/^\/api\/photos\/[0-9a-f-]{36}\.webp$/);

    const served = await request(app).get(url).buffer(true).parse((r, done) => {
      const chunks: Buffer[] = [];
      r.on('data', (c: Buffer) => chunks.push(c));
      r.on('end', () => done(null, Buffer.concat(chunks)));
    });
    expect(served.status).toBe(200);
    expect(served.headers['content-type']).toBe('image/webp');
    expect(served.headers['cache-control']).toBe('private, max-age=31536000, immutable');
    const meta = await sharp(served.body as Buffer).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(['webp', 710, 650]);
    expect((served.body as Buffer).length).toBeLessThan(original.length);

    expect(find(await publicMenu(), 'beef-tapa')?.photoUrl).toBe(url); // the website uses it
    const [entry] = await db.select().from(auditLog).where(and(eq(auditLog.action, 'menu.photo'), eq(auditLog.entityId, 'beef-tapa')));
    expect(entry.details).toMatchObject({ from: null });
  });

  it('replaces the previous upload (and deletes it), and can remove the upload', async () => {
    const first = (await upload(owner, 'beef-tapa', await jpeg('#c0392b'))).body.dish.photoUrl as string;
    const second = (await upload(owner, 'beef-tapa', await jpeg('#27ae60'))).body.dish.photoUrl as string;
    expect(second).not.toBe(first);
    expect((await request(app).get(first)).status).toBe(404);
    expect(await db.select({ id: dishPhoto.id }).from(dishPhoto).where(eq(dishPhoto.menuItemId, 'beef-tapa'))).toHaveLength(1);

    const removed = await owner.delete('/api/admin/menu/beef-tapa/photo').set('Origin', SITE_URL);
    expect(removed.body.dish).toMatchObject({ photoUrl: null, photo: 'beef-tapa' }); // back to the photo shipped with the site
    expect((await request(app).get(second)).status).toBe(404);
  });

  it('clears the old photo description, which described the previous photo', async () => {
    const before = (await owner.get('/api/admin/menu/seafood-special')).body.dish as AdminDish;
    expect(before.copy?.en.alt).toMatch(/crabs/);
    const after = (await upload(owner, 'seafood-special', await jpeg())).body.dish as AdminDish;
    expect([after.copy?.en.alt, after.copy?.fil?.alt]).toEqual(['', '']);
    expect(after.copy?.en.summary).toBe(before.copy?.en.summary); // the rest of the text is untouched
  });

  it('accepts a photo sent without a type (some phones), judging it by its contents', async () => {
    expect((await upload(owner, 'beef-tapa', await jpeg(), 'application/octet-stream')).status).toBe(200);
  });

  it('refuses SVGs and other formats, and photos too small or too large in pixels', async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"><rect width="900" height="900"/></svg>');
    expect((await upload(owner, 'beef-tapa', svg, 'image/png')).body.error).toMatch(/JPEG, PNG or WebP/);
    const tiny = await sharp({ create: { width: 120, height: 120, channels: 3, background: '#000' } }).png().toBuffer();
    expect((await upload(owner, 'beef-tapa', tiny, 'image/png')).body.error).toMatch(/too small/);
    // A small file that would decode to 49 megapixels.
    const huge = await sharp({ create: { width: 7000, height: 7000, channels: 3, background: '#fff' } }).png({ compressionLevel: 9, palette: true }).toBuffer();
    expect((await upload(owner, 'beef-tapa', huge, 'image/png')).status).toBe(400);
  });

  it('refuses files that are not photos, oversized uploads, and staff', async () => {
    expect((await upload(owner, 'beef-tapa', Buffer.from('definitely not a jpeg'))).status).toBe(400);
    expect((await upload(owner, 'beef-tapa', Buffer.from('hello'), 'text/plain')).status).toBe(400);
    expect((await upload(owner, 'beef-tapa', Buffer.alloc(13 * 1024 * 1024))).status).toBe(413);
    expect((await upload(staff, 'beef-tapa', await jpeg())).status).toBe(403);
    expect((await owner.delete('/api/admin/menu/beef-tapa/photo').set('Origin', SITE_URL)).status).toBe(200); // nothing to remove: fine
    expect((await upload(owner, 'no-such-dish', await jpeg())).status).toBe(404);
  });

  it('404s unknown or malformed photo URLs', async () => {
    expect((await request(app).get('/api/photos/00000000-0000-4000-8000-000000000000.webp')).status).toBe(404);
    expect((await request(app).get('/api/photos/../../etc/passwd')).status).toBe(404);
    expect((await request(app).get('/api/photos/not-a-uuid.webp')).status).toBe(404);
  });
});
