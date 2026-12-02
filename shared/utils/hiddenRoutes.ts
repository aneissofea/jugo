/**
 * Routes that exist in the app but are not published on production yet.
 * Staging, preview and local still show them.
 *
 * Leaving a route out of prerendering is not enough: the static host answers
 * any path it has no file for with 404.html, which boots the whole app, and
 * the app's router would still render the route in the browser. So this one
 * list feeds every guard:
 *   - the pages:extend hook in nuxt.config.ts (production builds drop the
 *     pages from the router, so their code is not even shipped)
 *   - nitro.prerender.ignore and sitemap.exclude in nuxt.config.ts
 *   - /llms.txt (shared/utils/llmsTxt.ts)
 *   - app/pages/[slug].vue, so the catch-all does not pick the URLs up instead
 *
 * Each entry hides that path and everything under it: '/solutions' covers
 * '/solutions/booking'. To publish, delete the line.
 */
export const PRODUCTION_HIDDEN_ROUTES: string[] = [
  // Developer tooling (the /dev/typography design-token check), never published
  '/dev',
  '/branding', // internal brand book: local + staging only
  '/social-media', // internal social playbook: local + staging only
  // '/solutions',
];

/**
 * Whether `path` (a URL, or a router pattern like '/solutions/:slug()') is a
 * hidden route or lies under one.
 */
export function isHiddenRoute(path: string, routes: string[] = PRODUCTION_HIDDEN_ROUTES): boolean {
  const clean = path.replace(/\/+$/, '') || '/';
  return routes.some((route) => clean === route || clean.startsWith(`${route}/`));
}
