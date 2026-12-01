/**
 * Basic auth for the preview environment.
 *
 * Nitro server middleware, deliberately NOT a root `middleware.ts` or a
 * `proxy.ts` registered through `proxy.entrypoint`: Vercel double-builds a
 * project that carries any routing middleware, running the whole build command
 * — and the whole prerender pass — twice per deployment. The filename and the
 * registration method make no difference; only having none at all does.
 *
 * This runs inside the Nitro server, so it covers a request only when Nitro
 * actually handles it. That is sound here because preview is real SSR
 * (`nuxt build`), while the mode that prerenders to static files (`production`,
 * via `nuxt generate`) has no credentials set and wants none. The one way to
 * break it is to prerender a route in preview, since Vercel would then serve
 * that route from the CDN without asking Nitro — which is why
 * `nitro.prerender.routes` is empty outside production.
 *
 * The skip list mirrors the matcher the Vercel middleware used, so what is and
 * is not protected has not changed: assets and anything with a file extension
 * pass through, and the browser replays the credentials on them anyway once it
 * has been challenged for the page.
 */
export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event);

  // production is the live site; preview-local is a developer's own machine
  const mode = config.public.siteMode;
  if (mode === 'production' || mode === 'preview-local') return;

  // Path only: a query string may hold dots (the /_cms proxy's Strapi
  // queries do, e.g. 'sections.hero-banner'), which must not skip auth
  const path = (event.node.req.url || '').split('?')[0]!;
  if (path.startsWith('/api/') || path.startsWith('/_nuxt/') || path.includes('.')) return;

  const username = config.basicAuthUser;
  const password = config.basicAuthPass;
  if (!username || !password) return;

  const challenge = (statusMessage: string) => {
    setHeader(event, 'WWW-Authenticate', 'Basic realm="Protected Site"');
    throw createError({statusCode: 401, statusMessage});
  };

  const authHeader = getHeader(event, 'authorization');
  if (!authHeader || !authHeader.startsWith('Basic ')) challenge('Authentication required');

  const [user, pass] = Buffer.from(authHeader!.substring(6), 'base64').toString('utf-8').split(':');
  if (user !== username || pass !== password) challenge('Invalid credentials');
});
