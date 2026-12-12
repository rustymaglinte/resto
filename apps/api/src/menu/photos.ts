import { eq } from 'drizzle-orm';
import sharp from 'sharp';
import { audit } from '../audit.ts';
import type { Db } from '../db/client.ts';
import { dishPhoto, menuItem } from '../db/schema.ts';
import { refuse, type Refusal } from '../result.ts';

/** The dish card's shape at 2× (355 × 325 on screen), so photos are sharp on phones. */
export const PHOTO_WIDTH = 710;
export const PHOTO_HEIGHT = 650;
/** Largest upload accepted (a full-size phone photo); what's stored is far smaller. */
export const PHOTO_UPLOAD_MAX = 12 * 1024 * 1024;
/** Content types accepted for the upload body. The format is then checked from the file's bytes (some phones send no type). */
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'application/octet-stream'];
/** Formats read from the file's bytes that are accepted ('heif' is how AVIF reports). Not SVG, TIFF, etc. */
const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp', 'gif', 'heif']);
/** Smaller than this would look blurry on the dish card. */
const MIN_SIDE = 300;
/** Enough for any phone photo (a 48 MP camera saves 12 MP by default); stops tiny files that decode to huge images. */
const MAX_PIXELS = 40_000_000;

/** URL an uploaded photo is served at. Each upload has its own id, so the URL never changes meaning. */
export const photoPath = (id: string) => `/api/photos/${id}.webp`;

/**
 * Re-encodes an upload: turns it upright (phone photos store rotation separately), crops it to the
 * dish card's shape around the most interesting part, and saves a compact WebP. Anything that isn't
 * a readable image is refused, and nothing from the original file (metadata, GPS) is kept.
 */
export async function processPhoto(input: Buffer): Promise<{ data: Buffer; width: number; height: number } | Refusal> {
  try {
    const meta = await sharp(input, { limitInputPixels: MAX_PIXELS }).metadata();
    if (!meta.format || !ALLOWED_FORMATS.has(meta.format)) return refuse(400, 'Please use a JPEG, PNG or WebP photo.');
    if ((meta.width ?? 0) < MIN_SIDE || (meta.height ?? 0) < MIN_SIDE) {
      return refuse(400, `That photo is too small. Please use one at least ${MIN_SIDE} × ${MIN_SIDE} pixels.`);
    }
    const { data, info } = await sharp(input, { limitInputPixels: MAX_PIXELS, failOn: 'error' })
      .rotate()
      .resize(PHOTO_WIDTH, PHOTO_HEIGHT, { fit: 'cover', position: 'attention' })
      .webp({ quality: 82, effort: 5 })
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  } catch {
    return refuse(400, 'That file could not be read as a photo. Please use a JPEG, PNG or WebP image.');
  }
}

/** Gives a dish a newly uploaded photo, replacing (and deleting) the previous upload. Owner only. */
export async function setDishPhoto(db: Db, dishId: string, upload: Buffer, actorId: string) {
  const processed = await processPhoto(upload);
  if ('ok' in processed) return processed;
  return db.transaction(async (tx) => {
    const [dish] = await tx.select().from(menuItem).where(eq(menuItem.id, dishId)).for('update');
    if (!dish) return refuse(404, 'Dish not found.');
    const [photo] = await tx
      .insert(dishPhoto)
      .values({
        menuItemId: dishId,
        data: processed.data,
        contentType: 'image/webp',
        width: processed.width,
        height: processed.height,
        byteSize: processed.data.length,
        uploadedBy: actorId,
      })
      .returning({ id: dishPhoto.id });
    // The photo description (alt text) described the previous photo, so it's cleared for the owner to rewrite.
    const copy = dish.copy && {
      en: { ...dish.copy.en, alt: '' },
      fil: dish.copy.fil && { ...dish.copy.fil, alt: '' },
    };
    const [updated] = await tx.update(menuItem).set({ photoId: photo.id, copy }).where(eq(menuItem.id, dishId)).returning();
    if (dish.photoId) await tx.delete(dishPhoto).where(eq(dishPhoto.id, dish.photoId));
    await audit(tx, {
      actorId,
      action: 'menu.photo',
      entityType: 'menu_item',
      entityId: dishId,
      details: { from: dish.photoId, to: photo.id, uploadBytes: upload.length, storedBytes: processed.data.length },
    });
    return updated;
  });
}

/** Removes a dish's uploaded photo; it falls back to a photo shipped with the site, or the placeholder. */
export async function removeDishPhoto(db: Db, dishId: string, actorId: string) {
  return db.transaction(async (tx) => {
    const [dish] = await tx.select().from(menuItem).where(eq(menuItem.id, dishId)).for('update');
    if (!dish) return refuse(404, 'Dish not found.');
    if (!dish.photoId) return dish;
    const [updated] = await tx.update(menuItem).set({ photoId: null }).where(eq(menuItem.id, dishId)).returning();
    await tx.delete(dishPhoto).where(eq(dishPhoto.id, dish.photoId));
    await audit(tx, { actorId, action: 'menu.photo', entityType: 'menu_item', entityId: dishId, details: { from: dish.photoId, to: null } });
    return updated;
  });
}

export async function getPhoto(db: Db, id: string) {
  const [photo] = await db
    .select({ data: dishPhoto.data, contentType: dishPhoto.contentType })
    .from(dishPhoto)
    .where(eq(dishPhoto.id, id));
  return photo;
}
