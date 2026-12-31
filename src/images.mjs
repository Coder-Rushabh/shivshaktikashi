// Turns every <img src="/assets/….webp"> in the built pages into a <picture> with AVIF and WebP
// in several widths, a blurred preview, and the sizes given on the tag. New photos need no extra
// work. Results are cached in node_modules/.cache, so only new or changed photos take time.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import sharp from 'sharp';

const WIDTHS = [160, 320, 480, 640, 760, 960, 1280, 1600];
const FORMATS = { avif: { quality: 45, effort: 4 }, webp: { quality: 76, effort: 5 } };
const TAG = /<img\b[^>]*?src="(\/assets\/[^"]+\.webp)"[^>]*>/g;

// `sizes` for a photo that fills its box. Each step is [media query or '', box width, box height];
// a wide photo in a tall box needs more pixels than the box is wide.
export const fit = (ratio, ...steps) => steps.map(([media, w, h]) =>
  `${media ? media + ' ' : ''}${h ? `max(${w}, calc(${h} * ${ratio.toFixed(3)}))` : w}`).join(', ');

export async function responsive({ root, out }) {
  const cache = join(root, 'node_modules/.cache/ssk-images'), dir = join(out, 'assets/r');
  [cache, dir].forEach(d => mkdirSync(d, { recursive: true }));
  const pages = readdirSync(out, { recursive: true }).filter(f => f.endsWith('.html')).map(f => join(out, f));
  const html = new Map(pages.map(f => [f, readFileSync(f, 'utf8')]));
  const used = new Set([...html.values()].flatMap(t => [...t.matchAll(TAG)].map(m => m[1])));

  const cached = async (name, make) => {
    const file = join(cache, name);
    if (!existsSync(file)) { writeFileSync(file + '.tmp', await make()); renameSync(file + '.tmp', file); }
    return file;
  };
  const made = new Map();
  await Promise.all([...used].map(async src => {
    const bytes = readFileSync(join(root, 'src', src));
    const { width, hasAlpha } = await sharp(bytes).metadata();
    const id = basename(src, '.webp') + '-' + createHash('sha256').update(bytes).update(JSON.stringify(FORMATS)).digest('hex').slice(0, 8);
    const widths = [...WIDTHS.filter(w => w < width * .9), width], sets = {};
    for (const [type, options] of Object.entries(FORMATS)) sets[type] = (await Promise.all(widths.map(async w => {
      const name = `${id}-${w}.${type}`;
      copyFileSync(await cached(name, () => sharp(bytes).resize(w)[type](options).toBuffer()), join(dir, name));
      return `/assets/r/${name} ${w}w`;
    }))).join(', ');
    const blur = hasAlpha ? '' : readFileSync(await cached(`${id}-blur.webp`, () => sharp(bytes).resize(16).blur(.6).webp({ quality: 30 }).toBuffer())).toString('base64');
    made.set(src, { sets, blur });
  }));

  for (const [file, text] of html) writeFileSync(file, text.replace(TAG, (tag, src) => {
    const { sets, blur } = made.get(src), sizes = tag.match(/ sizes="([^"]*)"/)?.[1];
    if (!sizes) throw new Error(`Missing sizes on ${src} in ${file}`);
    let img = tag.replace(/ sizes="[^"]*"/, '').replace('<img', `<img srcset="${sets.webp}" sizes="${sizes}" decoding="async"`);
    if (blur) {
      const bg = `background:url(data:image/webp;base64,${blur}) center/cover`;
      img = / style="/.test(img) ? img.replace(' style="', ` style="${bg};`) : img.replace('<img', `<img style="${bg}"`);
    }
    return `<picture><source type="image/avif" srcset="${sets.avif}" sizes="${sizes}">${img}</picture>`;
  }));
  return made.size;
}

// Background textures in a stylesheet: AVIF where the browser has it, the original WebP elsewhere
export async function backgrounds(css, { root, out }) {
  const cache = join(root, 'node_modules/.cache/ssk-images'), made = new Map();
  for (const [, src] of css.matchAll(/url\((\/assets\/[^)]+\.webp)\)/g)) {
    if (made.has(src)) continue;
    const bytes = readFileSync(join(root, 'src', src));
    const name = `${basename(src, '.webp')}-bg-${createHash('sha256').update(bytes).digest('hex').slice(0, 8)}.avif`, file = join(cache, name);
    if (!existsSync(file)) { writeFileSync(file + '.tmp', await sharp(bytes).avif({ quality: 45, effort: 5 }).toBuffer()); renameSync(file + '.tmp', file); }
    copyFileSync(file, join(out, 'assets/r', name));
    made.set(src, `image-set(url(/assets/r/${name}) type("image/avif"),url(${src}) type("image/webp"))`);
  }
  return css.replace(/url\((\/assets\/[^)]+\.webp)\)/g, (all, src) => made.get(src));
}
