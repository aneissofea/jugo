/**
 * Read proxy to Strapi for content fetched in the browser (strapi mode).
 *
 * Strapi's Public role grants nothing, so every read needs the read-only API
 * token, which is private runtime config and never reaches the client. On the
 * server strapiProvider.js calls Strapi directly; client-side navigation in an
 * SSR build (preview) comes here instead, and this adds the token.
 *
 * Only the collections the provider reads are forwarded, GET only. Preview
 * keeps it behind server/middleware/basicAuth.ts like any page. A static
 * production build has no server, so this route does not exist there; its
 * client navigation reads prerendered payloads.
 */
const ALLOWED = new Set(['pages', 'news', 'menus', 'site-constant']);

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  if (config.public.contentSource !== 'strapi') {
    throw createError({statusCode: 404, statusMessage: 'Page not found'});
  }

  const path = getRouterParam(event, 'path') || '';
  if (!/^[a-z0-9-]+(\/[A-Za-z0-9_-]+)?$/.test(path) || !ALLOWED.has(path.split('/')[0]!)) {
    throw createError({statusCode: 404, statusMessage: 'Page not found'});
  }

  return $fetch(`${config.public.apiDomain}/api/${path}${getRequestURL(event).search}`, {
    headers: config.apiReadToken ? {Authorization: `Bearer ${config.apiReadToken}`} : {},
  });
});
