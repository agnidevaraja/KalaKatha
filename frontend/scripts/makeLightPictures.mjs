/**
 * Makes the lighter copies of the original artworks.
 *   public/images/light/card/<art>/<name>.webp   for cards and thumbnails
 *   public/images/light/page/<art>/<name>.webp   for the large pictures on a page
 * The originals in public/images/<art>/ are only read, never changed.
 * Run with: node scripts/makeLightPictures.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const images = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/images');
const data = fs.readFileSync(path.join(images, '../../src/data/traditionsData.ts'), 'utf8');
const used = [
  ...new Set(
    [...data.matchAll(/'\/images\/((?:warli|madhubani|gond|kalamkari|phad)\/[\w-]+\.jpg)'/g)].map((m) => m[1])
  ),
];

const make = async (file, size, options, quality) => {
  const target = path.join(images, 'light', size, file.replace(/\.jpg$/, '.webp'));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const { size: bytes } = await sharp(path.join(images, file))
    .rotate()
    .resize({ ...options, withoutEnlargement: true })
    .webp({ quality })
    .toFile(target);
  return bytes;
};

const sizes = await Promise.all(
  used.map(async (file) => [
    file,
    fs.statSync(path.join(images, file)).size,
    await make(file, 'card', { width: 720 }, 76),
    await make(file, 'page', { width: 1600 }, 80),
  ])
);
for (const [file, full, card, page] of sizes) {
  const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;
  console.log(file.padEnd(30), 'full', kb(full), '| page', kb(page), '| card', kb(card));
}
