// One-time image pipeline: design/source-images/*.png -> src/assets/images/**/*.webp
// Dish exports from Figma have the offset shadow baked in (372x342 = 355x325 photo + 17px shadow),
// so we crop the photo out and draw the shadow in CSS instead.
import sharp from 'sharp';
import { mkdir, readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';

const SRC = 'design/source-images';
const OUT = 'src/assets/images';

const DISH_CROP = { left: 0, top: 0, width: 355, height: 325 };

const jobs = [
  { src: 'chicken.png', out: 'hero/chicken.webp' },
  { src: 'pepper.png', out: 'hero/pepper.webp' },
  { src: 'salt.png', out: 'hero/salt.webp' },
  { src: 'couple.png', out: 'story/couple.webp' },
  ...[
    'adobo',
    'seafood',
    'sinigang',
    'roasted-chicken',
    'bulalo',
    'kare-kare',
    'fried-bangus',
    'dinuguan',
    'pinakbet',
    'torta',
  ].map((name) => ({ src: `${name}.png`, out: `dishes/${name}.webp`, crop: DISH_CROP })),
];

for (const job of jobs) {
  const dest = path.join(OUT, job.out);
  await mkdir(path.dirname(dest), { recursive: true });
  let img = sharp(path.join(SRC, job.src));
  if (job.crop) img = img.extract(job.crop);
  const info = await img.webp({ quality: 85, alphaQuality: 90, effort: 6 }).toFile(dest);
  console.log(`${dest}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}

// Social share image, cropped from the hero of the design export.
await mkdir('public', { recursive: true });
await sharp('design/photo_reference.png')
  .extract({ left: 0, top: 0, width: 1512, height: 794 })
  .resize(1200, 630)
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/og-image.jpg');
console.log('public/og-image.jpg  1200x630');

// Second pass: Wikimedia Commons dish photos (see design/source-images/commons/credits.json
// for attribution). Cropped to 710x650 (2x the 355x325 dish card).
const COMMONS = path.join(SRC, 'commons');
const credits = JSON.parse(await readFile(path.join(COMMONS, 'credits.json'), 'utf8'));
const exists = (p) => access(p).then(() => true, () => false);

for (const entry of credits) {
  let src;
  for (const ext of ['jpg', 'jpeg', 'png', 'webp']) {
    const candidate = path.join(COMMONS, `${entry.id}.${ext}`);
    if (await exists(candidate)) { src = candidate; break; }
  }
  if (!src) throw new Error(`No source image for ${entry.id} in ${COMMONS}`);
  const dest = path.join(OUT, 'dishes', `${entry.id}.webp`);
  await mkdir(path.dirname(dest), { recursive: true });
  const info = await sharp(src)
    .resize(710, 650, { fit: 'cover', position: entry.crop || 'attention' })
    .webp({ quality: 82, effort: 6 })
    .toFile(dest);
  console.log(`${dest}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}

// Third pass: small thumbnails of every dish photo for the Photo Credits page (2x of 96x88),
// so that page doesn't download every full-size photo.
const thumbsDir = path.join(OUT, 'thumbs');
await mkdir(thumbsDir, { recursive: true });
for (const file of (await readdir(path.join(OUT, 'dishes'))).filter((f) => f.endsWith('.webp'))) {
  await sharp(path.join(OUT, 'dishes', file))
    .resize(192, 176, { fit: 'cover' })
    .webp({ quality: 75 })
    .toFile(path.join(thumbsDir, file));
}
console.log(`${thumbsDir}  thumbnails written`);
