import {slugFromPath} from '#shared/utils/contentSlug';

/**
 * Pure normalization functions shared by both content providers.
 *
 * Whatever the source (Nuxt Content JSON or the Strapi v5 API), providers
 * must hand the app the SAME shape: flat entities carrying only content
 * fields, sections dispatchable via `section.type`, and media URLs the
 * browser can resolve. Components never see source-specific fields.
 *
 * These functions are pure (no Nuxt context) so they can be unit-tested
 * with vitest and reused by the migration tooling.
 */

/** Nuxt Content / Strapi bookkeeping fields the app must never rely on. */
const INTERNAL_KEYS = [
  'body', 'meta', 'stem', 'extension', 'navigation', 'seo', '__hash__', 'id',
];

/** Fields that hold media objects ({url, ...}) at any level we consume. */
const MEDIA_KEYS = [
  'image', 'video', 'banner', 'background_image', 'icon', 'logo', 'thumbnail',
];

function stripInternals(doc) {
  const out = {...doc};
  for (const key of INTERNAL_KEYS) delete out[key];
  return out;
}

/**
 * Resolve a media object's URL against a base (the Strapi host).
 * Host-relative URLs ("/uploads/...") get prefixed; absolute URLs and
 * empty bases pass through. Non-objects/missing media return undefined.
 */
export function normalizeMediaUrl(media, base = '') {
  if (!media || typeof media !== 'object' || !media.url) return undefined;
  if (!base || !media.url.startsWith('/')) return media;
  return {...media, url: `${base.replace(/\/$/, '')}${media.url}`};
}

function normalizeMediaFields(obj, base) {
  if (!obj || typeof obj !== 'object') return obj;
  const out = {...obj};
  for (const key of MEDIA_KEYS) {
    // Plain strings (SVG icon paths, static assets) pass through untouched —
    // only media objects are resolved, and empty {url: ""} placeholders drop.
    if (key in out && typeof out[key] === 'object' && out[key] !== null) {
      const media = normalizeMediaUrl(out[key], base);
      if (media) out[key] = media;
      else delete out[key];
    }
  }
  return out;
}

/**
 * Normalize one section: guarantee a `type` the registry can dispatch on
 * (Strapi dynamic zones carry `__component: "sections.hero-slideshow"`
 * instead) and resolve media URLs on the section and its items.
 */
export function normalizeSection(section, mediaBase = '') {
  if (!section || typeof section !== 'object') return section;
  const type = section.type ?? section.__component?.split('.').pop();
  const out = normalizeMediaFields({...section, type}, mediaBase);
  if (Array.isArray(out.items)) {
    out.items = out.items.map((item) => normalizeMediaFields(item, mediaBase));
  }
  return out;
}

/** Normalize a page entity from either source. */
export function normalizePage(raw, {mediaBase = ''} = {}) {
  if (!raw) return null;
  const page = normalizeMediaFields(stripInternals(raw), mediaBase);
  page.slug = raw.slug ?? slugFromPath(raw.path);
  if (Array.isArray(page.sections)) {
    page.sections = page.sections.map((s) => normalizeSection(s, mediaBase));
  }
  return page;
}

/** Normalize a news article from either source. */
export function normalizeNews(raw, {mediaBase = ''} = {}) {
  if (!raw) return null;
  const article = normalizeMediaFields(stripInternals(raw), mediaBase);
  article.slug = raw.slug ?? slugFromPath(raw.path);
  return article;
}

/** Normalize a menu: the app consumes only `items[]` (max 2 levels). */
export function normalizeMenu(raw) {
  if (!raw) return null;
  return {items: raw.items ?? []};
}

/** Normalize site constants; resolves social link icons. */
export function normalizeSiteConstants(raw, {mediaBase = ''} = {}) {
  if (!raw) return null;
  const constants = stripInternals(raw);
  if (Array.isArray(constants.social_media_links)) {
    constants.social_media_links = constants.social_media_links.map(
        (link) => normalizeMediaFields(link, mediaBase),
    );
  }
  return constants;
}
