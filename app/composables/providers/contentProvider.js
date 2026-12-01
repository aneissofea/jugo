import {pathFromSlug} from '#shared/utils/contentSlug';
import {
  normalizeMenu,
  normalizeNews,
  normalizePage,
  normalizeSiteConstants,
} from '~/utils/contentNormalizers';

/**
 * Nuxt Content provider — the ONLY file in the app allowed to call
 * `queryCollection`. It is loaded lazily by useContentData.js and never
 * evaluated when NUXT_PUBLIC_CONTENT_SOURCE=strapi (where the @nuxt/content
 * module — and therefore the queryCollection auto-import — is absent).
 *
 * Every fetcher returns the normalized shape shared with strapiProvider.js,
 * so pages/components are source-agnostic.
 */

/** Menu name (shared with Strapi menu slugs) -> Nuxt Content collection. */
const MENU_COLLECTIONS = {
  'header-main-menu': 'headerMainMenu',
  'header-additional-menu': 'headerAdditionalMenu',
  'footer-menu': 'footerMenu',
  'legal-compliance-menu': 'legalComplianceMenu',
};

export async function fetchSiteConstants() {
  const doc = await queryCollection('siteConstants').first();
  return normalizeSiteConstants(doc);
}

export async function fetchPage(slug) {
  const doc = await queryCollection('pages').path(pathFromSlug(slug)).first();
  return normalizePage(doc);
}

export async function fetchNewsList() {
  const docs = await queryCollection('news').all();
  return docs
      .map((doc) => normalizeNews(doc))
      .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''));
}

export async function fetchNews(slug) {
  const doc = await queryCollection('news').where('path', '=', slug).first();
  return normalizeNews(doc);
}

export async function fetchMenu(name) {
  const collection = MENU_COLLECTIONS[name];
  if (!collection) return null;
  const doc = await queryCollection(collection).first();
  return normalizeMenu(doc);
}
