/**
 * Transform /content JSON (Nuxt Content sandbox) into Strapi-v5-shaped
 * fixtures under /fixtures/strapi, served by scripts/mock-strapi.mjs.
 *
 * This is also the PROTOTYPE for the real content->Strapi migration: the
 * transforms applied here (path -> slug, section type -> __component,
 * dropping empty media placeholders) are exactly what the migration script
 * must do before writing entries via Strapi's Document Service.
 *
 * The output is deterministic — same input, byte-identical output — so it
 * can be diffed and asserted in tests.
 *
 * Usage: npm run fixtures:strapi
 */
import {mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {slugFromPath} from '../shared/utils/contentSlug.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const contentDir = join(root, 'content');
const outDir = join(root, 'fixtures/strapi');

const readJsonDir = (dir) =>
    readdirSync(join(contentDir, dir))
        .filter((f) => f.endsWith('.json'))
        .sort()
        .map((f) => JSON.parse(readFileSync(join(contentDir, dir, f), 'utf8')));

/** Field names that hold media objects (mirrors contentNormalizers.js). */
const MEDIA_KEYS = new Set(
    ['image', 'video', 'banner', 'background_image', 'icon', 'logo', 'thumbnail']);

/** Drop {url: ""} media placeholders — not valid Strapi media relations. */
function cleanMedia(value) {
  if (Array.isArray(value)) return value.map(cleanMedia);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [key, v] of Object.entries(value)) {
      if (MEDIA_KEYS.has(key) && v && typeof v === 'object' && !v.url) continue;
      out[key] = cleanMedia(v);
    }
    return out;
  }
  return value;
}

/** Nuxt Content section -> Strapi dynamic-zone component. */
function toStrapiSection({type, ...rest}) {
  return {__component: `sections.${type}`, ...rest};
}

function toStrapiPage(doc, id) {
  const {path, sections, ...rest} = doc;
  return cleanMedia({
    id,
    slug: slugFromPath(path),
    ...rest,
    ...(sections ? {sections: sections.map(toStrapiSection)} : {}),
  });
}

function toStrapiNews(doc, id) {
  const {path, ...rest} = doc;
  return cleanMedia({id, slug: slugFromPath(path), ...rest});
}

const collection = (data) => ({
  data,
  meta: {pagination: {page: 1, pageSize: 100, pageCount: 1, total: data.length}},
});

const MENUS = [
  ['header-main-menu', 'header-main-menu/menu.json'],
  ['header-additional-menu', 'header-additional-menu/menu.json'],
  ['footer-menu', 'footer-menu/menu.json'],
  ['legal-compliance-menu', 'legal-compliance-menu/menu.json'],
];

mkdirSync(outDir, {recursive: true});

const write = (name, value) =>
    writeFileSync(join(outDir, name), `${JSON.stringify(value, null, 2)}\n`);

write('pages.json', collection(
    readJsonDir('pages').map((doc, i) => toStrapiPage(doc, i + 1))));
write('news.json', collection(
    readJsonDir('news').map((doc, i) => toStrapiNews(doc, i + 1))));
write('menus.json', collection(MENUS.map(([slug, file], i) => ({
  id: i + 1,
  slug,
  ...JSON.parse(readFileSync(join(contentDir, file), 'utf8')),
}))));
write('site-constant.json', {
  data: cleanMedia({
    id: 1,
    ...JSON.parse(readFileSync(join(contentDir, 'site-constants/constants.json'), 'utf8')),
  }),
  meta: {},
});

console.log(`Strapi fixtures written to ${outDir}`);
