/**
 * Canonical slug <-> path mapping shared by the content providers, the
 * prerender hook in nuxt.config.ts, and the Strapi migration tooling.
 *
 * Content JSON keeps `path` as its canonical field (Nuxt Content routing and
 * Nuxt Studio depend on it); Strapi entries use `slug`. This bijection is the
 * single place that translates between the two — never derive a slug or a
 * route from a path anywhere else.
 */

export const HOME_SLUG = 'home';

/** '/' -> 'home', '/about' -> 'about', 'components' -> 'components' */
export function slugFromPath(path: string): string {
  if (path === '/') return HOME_SLUG;
  return path.replace(/^\//, '');
}

/** 'home' -> '/', 'about' -> 'about' (Nuxt Content page paths keep the stored format) */
export function pathFromSlug(slug: string): string {
  return slug === HOME_SLUG ? '/' : slug;
}

/** 'home' -> '/', 'about' -> '/about' (browser route for a page slug) */
export function routeFromSlug(slug: string): string {
  return slug === HOME_SLUG ? '/' : `/${slug.replace(/^\//, '')}`;
}
