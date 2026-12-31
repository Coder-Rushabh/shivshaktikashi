// Makes the favicons, app icons, logo files and social sharing images from src/art/logo-mark.svg.
//   npm run brand
// Run it after changing the logo or adding a photo to photos.json, and commit what it writes.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), to = f => join(root, 'src/assets', f);
const MAROON = '#671231', IVORY = '#fffaf5';
const inner = readFileSync(join(root, 'src/art/logo-mark.svg'), 'utf8').trim().replace(/^<svg[^>]*>|<\/svg>$/g, '');
const mark = (x, y, size, colour, flame = '#e08a1e') => `<g transform="translate(${x} ${y}) scale(${size / 64})" fill="none" color="${colour}">${inner.replaceAll('currentColor', colour).replace('#e08a1e', flame)}</g>`;
const word = (x, y, size, colour, anchor = 'start') => `<text x="${x}" y="${y}" fill="${colour}" text-anchor="${anchor}" font-family="Tinos,'Times New Roman',serif" font-weight="700" font-size="${size}" letter-spacing="${-size * .01}">ShivShaktiKashi</text>`;
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
// pad is the empty edge around the mark, as a share of the tile
const tile = (size, pad, radius = 0) => svg(size, size, `<rect width="${size}" height="${size}" rx="${size * radius}" fill="${MAROON}"/>${mark(size * pad, size * pad, size * (1 - 2 * pad), IVORY, '#f0a83a')}`);

mkdirSync(to('brand'), { recursive: true });
mkdirSync(to('og'), { recursive: true });
writeFileSync(to('brand/icon.svg'), tile(64, .14, .22));
writeFileSync(to('brand/logo-mark.svg'), svg(64, 64, mark(0, 0, 64, MAROON)));
const png = (source, file) => sharp(Buffer.from(source)).png({ compressionLevel: 9, palette: true }).toFile(to(file));
await png(tile(180, .18), 'brand/apple-touch-icon.png');
await png(tile(192, .14, .22), 'brand/icon-192.png');
await png(tile(512, .14, .22), 'brand/icon-512.png');
await png(tile(512, .24), 'brand/icon-maskable-512.png');
await png(tile(1024, .2), 'brand/profile-square-1024.png'); // Google Business Profile and social pages
await png(svg(1180, 200, mark(10, 14, 172, MAROON) + word(215, 137, 128, MAROON)), 'brand/logo.png');
await png(svg(1180, 200, mark(10, 14, 172, IVORY, '#f0a83a') + word(215, 137, 128, IVORY)), 'brand/logo-light.png');

// favicon.ico: a small header, then one PNG per size
const sizes = [16, 32, 48], icons = await Promise.all(sizes.map(s => sharp(Buffer.from(tile(256, .1, .2))).resize(s).png().toBuffer()));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let at = head.length;
icons.forEach((b, i) => {
  const o = 6 + 16 * i;
  head[o] = head[o + 1] = sizes[i];
  head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(b.length, o + 8); head.writeUInt32LE(at, o + 12);
  at += b.length;
});
writeFileSync(to('favicon.ico'), Buffer.concat([head, ...icons]));

// Sharing images, 1200 x 630. JPEG because some apps still ignore WebP here.
const photos = Object.keys(JSON.parse(readFileSync(join(root, 'src/content/photos.json'), 'utf8')));
const shade = svg(1200, 630, `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#2d0816" stop-opacity="0"/><stop offset="1" stop-color="#2d0816" stop-opacity=".94"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/>${mark(64, 478, 88, IVORY, '#f0a83a')}${word(172, 545, 68, IVORY)}<text x="66" y="598" fill="#f6dfd7" font-family="Tinos,'Times New Roman',serif" font-size="29">Spiritual journeys from Kashi to the Himalaya</text>`);
await Promise.all(photos.map(k => sharp(to(`images/${k}.webp`)).resize(1200, 630, { fit: 'cover', position: k === 'hero' ? 'top' : 'centre' }).composite([{ input: Buffer.from(shade) }]).jpeg({ quality: 80, mozjpeg: true }).toFile(to(`og/${k}.jpg`))));
console.log(`Icons and ${photos.length} sharing images written to src/assets`);
