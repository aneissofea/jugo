import qs from 'qs';
import {
  normalizeMenu,
  normalizeNews,
  normalizePage,
  normalizeSiteConstants,
} from '~/utils/contentNormalizers';

/**
 * Strapi v5 provider — REST query builders returning the same normalized
 * shape as contentProvider.js. Loaded lazily by useContentData.js when
 * NUXT_PUBLIC_CONTENT_SOURCE=strapi.
 *
 * Every fetcher takes ctx = {apiDomain, readToken} captured synchronously by
 * the facade (never call useRuntimeConfig here — Nuxt context is not
 * guaranteed inside a lazily imported module after an await).
 *
 * Strapi's Public role stays closed: reads carry a read-only API token
 * (NUXT_API_READ_TOKEN, private runtime config). On the server — including
 * every page `nuxt generate` prerenders — Strapi is called directly with it.
 * In the browser, where the token is not available, reads go through the
 * Nitro proxy server/routes/_cms/[...path].get.ts, which adds it. A static
 * build has no proxy, but its client navigation reads the prerendered
 * payloads instead of calling Strapi.
 *
 * IMPORTANT — Strapi Performance Rules:
 *
 * 1. NEVER use `populate=*` — it causes Strapi to JOIN every relation
 *    recursively, which spikes CPU usage and slows response times.
 *
 * 2. Always use SELECTIVE populate — only request the fields and relations
 *    the templates actually use. Build queries with `qs` and
 *    {encodeValuesOnly: true} to keep URLs readable and below Apache's ~8KB
 *    URL limit.
 *
 * 3. For listing queries fetch only summary fields (title, slug,
 *    description, image) — never populate sections.
 *
 * 4. Dynamic zones (the `sections` field) MUST be populated with the Strapi
 *    v5 per-component `on` syntax — zone components have different fields,
 *    and shared population of a field a component doesn't have is rejected.
 *    Register each new section component in SECTION_POPULATE below.
 *
 * 5. For large collections, set `pagination[pageSize]` (Strapi defaults
 *    to 25).
 */

// ---------------------------------------------------------------------------
// Shared populate constants (keep query strings short)
// ---------------------------------------------------------------------------
const IMG = {fields: ['url', 'alternativeText', 'width', 'height']};
const VIDEO = {fields: ['url']};
const BUTTON = {fields: ['label', 'url', 'target', 'icon', 'style', 'iconClass', 'iconPos']};
const SEO = {fields: ['metaTitle', 'metaDescription']};
const SEO_FULL = {fields: ['metaTitle', 'metaDescription', 'metaKeywords', 'structuredData']};

/**
 * Per-component populate map for the `sections` dynamic zone (v5 `on`
 * syntax). Keys are Strapi component UIDs: `sections.<type>` where <type>
 * is the section type registered in useSectionRegistry.ts and
 * shared/schemas/sections.ts.
 */
const SECTION_POPULATE = {
  'sections.hero-slideshow': {
    populate: {
      items: {
        populate: {image: IMG, video: VIDEO, icon: IMG, buttons: BUTTON},
      },
    },
  },
  'sections.hero-banner': {
    populate: {banner: IMG},
  },
  'sections.sliders': {
    populate: {sliders: {fields: ['title', 'description']}},
  },
};

const fetchStrapi = (ctx, path, query) => {
  const search = qs.stringify(query, {encodeValuesOnly: true});
  return import.meta.server
      ? $fetch(`${ctx.apiDomain}/api/${path}?${search}`, {
        headers: ctx.readToken ? {Authorization: `Bearer ${ctx.readToken}`} : {},
      })
      : $fetch(`/_cms/${path}?${search}`);
};

export async function fetchSiteConstants(ctx) {
  const {data} = await fetchStrapi(ctx, 'site-constant', {
    populate: {
      logo: IMG,
      social_media_links: {
        fields: ['label', 'url', 'iconClass'],
        populate: {icon: IMG},
      },
      opening_hours: {fields: ['dayOfWeek', 'opens', 'closes']},
    },
  });
  return normalizeSiteConstants(data, {mediaBase: ctx.apiDomain});
}

export async function fetchPage(slug, ctx) {
  const {data} = await fetchStrapi(ctx, 'pages', {
    filters: {slug: {$eq: slug}},
    fields: ['title', 'slug', 'description', 'updatedAt'],
    populate: {
      seo_settings: SEO_FULL,
      banner: IMG,
      sections: {on: SECTION_POPULATE},
    },
  });
  return normalizePage(data?.[0], {mediaBase: ctx.apiDomain});
}

export async function fetchNewsList(ctx) {
  const {data} = await fetchStrapi(ctx, 'news', {
    fields: ['title', 'slug', 'description', 'publishedAt'],
    populate: {image: IMG},
    sort: ['publishedAt:desc'],
    pagination: {pageSize: 100},
  });
  return (data ?? []).map((a) => normalizeNews(a, {mediaBase: ctx.apiDomain}));
}

export async function fetchNews(slug, ctx) {
  const {data} = await fetchStrapi(ctx, 'news', {
    filters: {slug: {$eq: slug}},
    fields: ['title', 'slug', 'description', 'publishedAt', 'updatedAt'],
    populate: {seo_settings: SEO_FULL, image: IMG},
  });
  return normalizeNews(data?.[0], {mediaBase: ctx.apiDomain});
}

export async function fetchMenu(name, ctx) {
  const {data} = await fetchStrapi(ctx, 'menus', {
    filters: {slug: {$eq: name}},
    populate: {
      items: {
        fields: ['label', 'url', 'target'],
        populate: {
          items: {fields: ['label', 'url', 'target']},
        },
      },
    },
  });
  return normalizeMenu(data?.[0]);
}

export {SEO, SEO_FULL, IMG, VIDEO, BUTTON};
