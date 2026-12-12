// Runs against a real Postgres: `npm run db:up`, then `npm run test:db`.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { and, eq, sql } from 'drizzle-orm';
import type { AdminDish, PublicDish } from '@lutong-bahay/shared/api';
import { createOwner } from '../auth/accounts.ts';
import { auditLog, menuItem } from '../db/schema.ts';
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
