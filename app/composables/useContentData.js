/**
 * Source-agnostic content facade — the ONLY entry point pages and components
 * may use to fetch content. Never call queryCollection or the Strapi API
 * directly from a page/component.
 *
 * The active source is selected by NUXT_PUBLIC_CONTENT_SOURCE
 * ('content' | 'strapi', default 'content'):
 *   - content: Nuxt Content JSON files in /content (editable in Nuxt Studio)
 *   - strapi:  the Strapi v5 REST API at NUXT_PUBLIC_API_DOMAIN
 *
 * Both providers return the same normalized shape (see
 * ~/utils/contentNormalizers.js), so switching source never touches
 * templates. Providers are loaded lazily so the Nuxt Content code path is
 * never evaluated in strapi mode (where @nuxt/content is excluded from the
 * build).
 *
 * Usage:
 *   const {data: page} = await getPage('home');
 *   const {data: article} = await getNewsArticle(route.params.slug);
 *   const {data: menu} = await getMenu('header-main-menu');
 *   const {data: constants} = await getSiteConstants();
 */

const providers = {
  content: () => import('./providers/contentProvider'),
  strapi: () => import('./providers/strapiProvider'),
};

/**
 * Shared fetch wrapper: source-scoped useAsyncData key (so payloads from
 * different sources never collide), lazy provider dispatch, and
 * runWithContext (queryCollection needs the Nuxt app context, which is lost
 * after the dynamic-import await on the server).
 */
async function fetchFromSource(resource, fetcherName, arg) {
  const config = useRuntimeConfig();
  const source = config.public.contentSource === 'strapi' ? 'strapi' : 'content';
  // apiReadToken is private runtime config: set on the server, undefined in
  // the browser (where strapiProvider goes through the /_cms proxy instead)
  const ctx = {apiDomain: config.public.apiDomain, readToken: config.apiReadToken};
  const key = arg ? `${source}:${resource}:${arg}` : `${source}:${resource}`;

  return useAsyncData(key, async (nuxtApp) => {
    const provider = await providers[source]();
    return nuxtApp.runWithContext(() =>
        arg === undefined ? provider[fetcherName](ctx) : provider[fetcherName](arg, ctx));
  });
}

function assertFound(data, statusMessage) {
  if (!data.value) {
    throw createError({statusCode: 404, statusMessage, fatal: true});
  }
}

/** Site constants (company info, contact details, social links). */
export async function getSiteConstants() {
  return fetchFromSource('site-constants', 'fetchSiteConstants');
}

/**
 * A single page with sections, by slug ('home' for the homepage).
 * Throws 404 when the slug doesn't exist.
 */
export async function getPage(slug) {
  const {data} = await fetchFromSource('page', 'fetchPage', slug);
  assertFound(data, 'Page Not Found');
  return {data};
}

/** All news articles (summary fields, newest first). */
export async function getNewsList() {
  return fetchFromSource('news-list', 'fetchNewsList');
}

/** A single news article by slug. Throws 404 when missing. */
export async function getNewsArticle(slug) {
  const {data} = await fetchFromSource('news', 'fetchNews', slug);
  assertFound(data, 'News Not Found');
  return {data};
}

/**
 * A menu by name: 'header-main-menu' | 'header-additional-menu' |
 * 'footer-menu' | 'legal-compliance-menu'.
 */
export async function getMenu(name) {
  return fetchFromSource('menu', 'fetchMenu', name);
}
