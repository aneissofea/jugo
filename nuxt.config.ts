// https://nuxt.com/docs/api/configuration/nuxt-config
import {defineNuxtConfig} from 'nuxt/config';
import {primevuePreset} from './primevue/primevuePreset';
import {useNuxtConfigAppHead} from './app/composables/useNuxtConfigAppHead';
import tailwindcss from '@tailwindcss/vite';
import {routeFromSlug, slugFromPath} from './shared/utils/contentSlug';
import {PRODUCTION_HIDDEN_ROUTES, isHiddenRoute} from './shared/utils/hiddenRoutes';

/**
 * Every redirect also answers with a trailing slash ('/about/' as well as
 * '/about'), straight to the final page in one hop. A static build prerenders
 * a file at each redirected path, so without this '/old-path/' is served that
 * file (a browser-side meta refresh) instead of a server redirect. Add old-site
 * redirects to routeRules as `'/old-path': {redirect: {to: '/new', statusCode: 301}}`.
 * vercel.json's `trailingSlash: false` folds every other '/path/' into '/path'.
 *
 * Static (production) builds only. A server build (staging) has no prerendered
 * files to bypass, and its Vercel preset names a function after each route
 * with the slash dropped, so '/old' and '/old/' collide and the build fails
 * (EEXIST on '<route>.func'); there Vercel's own 308 folds the slash first.
 */
function withSlashVariants<T extends Record<string, {redirect?: unknown}>>(rules: T): T {
  if (process.env.NUXT_PUBLIC_SITE_MODE !== 'production') return rules;
  const variants = Object.fromEntries(Object.entries(rules)
      .filter(([path, rule]) => rule.redirect && path !== '/' && !path.endsWith('/') && !path.includes('*'))
      .map(([path, rule]) => [`${path}/`, rule]));
  return {...variants, ...rules};
}

// 'content' (Nuxt Content JSON in /content, editable via Nuxt Studio) or
// 'strapi' (Strapi v5 REST API). Controls module inclusion, the prerender
// hook, and the runtime data provider — requires a rebuild to change.
const contentSource = process.env.NUXT_PUBLIC_CONTENT_SOURCE === 'strapi'
    ? 'strapi'
    : 'content';

export default defineNuxtConfig({
  app: {
    head: useNuxtConfigAppHead().head,
    pageTransition: {
      name: 'page',
    },
  },
  compatibilityDate: '2026-03-01',
  components: [
    {path: '~/components', pathPrefix: false},
  ],
  content: {
    experimental: {
      sqliteConnector: process.env.NUXT_PUBLIC_SITE_MODE === 'preview'
          ? 'native'
          : 'better-sqlite3', //To fix issue with Vercel and better-sqlite3 on Node24: https://github.com/nuxt/content/issues/3689
    },
  },
  vue: {
    compilerOptions: {
      isCustomElement: (tag) => tag.startsWith('swiper-'),
    },
  },
  css: [
    'primeicons/primeicons.css',
    '~/assets/css/font.css',
    '~/assets/css/tailwind.css',
    '~/assets/css/transitions.css',
  ],
  devServer: {
    // Stable per-project dev port, assigned by the setup wizard (hashed from
    // the project name) so every local project has a fixed, known port.
    port: Number(process.env.NUXT_DEV_PORT) || 3000,
  },
  devtools: {enabled: false},
  experimental: {
    // Nuxt's current default, pinned so it survives future default changes:
    // when a hashed /_nuxt chunk 404s after a redeploy, reload the app to the
    // target route instead of rendering the error page. Real browsers
    // self-heal this way; crawlers that don't reload are covered by the
    // noindex meta in app/error.vue.
    emitRouteChunkError: 'automatic',
  },
  image: {
    // Allow NuxtImg to optimize media served from the CMS host (strapi mode).
    domains: process.env.NUXT_PUBLIC_API_DOMAIN
        ? [new URL(process.env.NUXT_PUBLIC_API_DOMAIN).host]
        : [],
  },
  // i18n: {
  //   defaultLocale: 'en',
  //   locales: [
  //     {code: 'en', name: 'English', file: 'en.json'},
  //   ],
  // },
  hooks: {
    // Strapi's Public role is closed: every content read needs the read-only
    // token. Projects usually switch to strapi mode long after setup, so flag
    // a missing token on every dev start / build rather than at the first
    // 403. (A strapi-mode production build then fails outright, below.)
    ready() {
      if (contentSource === 'strapi' && !process.env.NUXT_API_READ_TOKEN) {
        console.warn('\n⚠  NUXT_API_READ_TOKEN is not set. Strapi content reads will fail with 403.\n'
            + '   Create a read-only token in Strapi admin → Settings → API Tokens and set it in .env\n'
            + '   (and in Vercel). See "Strapi reads require a read-only API token" in CLAUDE.md.\n');
      }
    },
    // Production builds leave unpublished pages (shared/utils/hiddenRoutes.ts)
    // out of the router altogether. Skipping their prerender is not enough: the
    // static 404.html boots the whole app, whose router would still render
    // them in the browser. Without the route they are any other unknown URL.
    'pages:extend'(pages) {
      if (process.env.NUXT_PUBLIC_SITE_MODE !== 'production') return;
      const prune = (list: typeof pages) => {
        for (let i = list.length - 1; i >= 0; i--) {
          const page = list[i]!;
          if (isHiddenRoute(page.path)) list.splice(i, 1);
          else if (page.children?.length) prune(page.children);
        }
      };
      prune(pages);
    },
    // Registers every content-driven route for SSG. crawlLinks alone misses
    // orphan pages (e.g. news articles not linked from any menu), so routes
    // are read from the active content source directly.
    async 'prerender:routes'(ctx) {
      if (process.env.NUXT_PUBLIC_SITE_MODE !== 'production') return;

      // Generic pages (other than '/') render through /app/pages/[slug].vue.
      // A project that deletes it (every page built by hand) skips page slugs.
      const {existsSync} = await import('node:fs');
      const hasSlugPage = existsSync('./app/pages/[slug].vue');
      const addPageRoute = (slug: string) => {
        const route = routeFromSlug(slug);
        if (route === '/' || hasSlugPage) ctx.routes.add(route);
      };

      if (contentSource === 'strapi') {
        const apiDomain = process.env.NUXT_PUBLIC_API_DOMAIN;
        // Strapi's Public role is closed, so the build must read with a
        // read-only API token. Without one every request is a 403 and the
        // site would be generated empty; fail the build instead.
        const readToken = process.env.NUXT_API_READ_TOKEN;
        if (!readToken) {
          throw new Error('NUXT_API_READ_TOKEN is required for a strapi-mode production build (see .env.example).');
        }
        const fetchSlugs = async (path: string) => {
          const res = await fetch(
              `${apiDomain}/api/${path}?fields[0]=slug&pagination[pageSize]=100`,
              {headers: {Authorization: `Bearer ${readToken}`}});
          if (!res.ok) throw new Error(`Strapi /api/${path} returned ${res.status} — check NUXT_API_READ_TOKEN.`);
          const {data} = await res.json();
          return (data ?? []).map((entry: {slug: string}) => entry.slug);
        };
        for (const slug of await fetchSlugs('pages')) addPageRoute(slug);
        for (const slug of await fetchSlugs('news')) {
          ctx.routes.add(`/news/${slug}`);
        }
      } else {
        const {readdir, readFile} = await import('node:fs/promises');
        const readJsonDir = async (dir: string) => {
          const files = (await readdir(dir)).filter((f) => f.endsWith('.json'));
          return Promise.all(files.map(async (f) =>
              JSON.parse(await readFile(`${dir}/${f}`, 'utf-8'))));
        };
        for (const page of await readJsonDir('./content/pages')) {
          addPageRoute(slugFromPath(page.path));
        }
        for (const article of await readJsonDir('./content/news')) {
          ctx.routes.add(`/news/${slugFromPath(article.path)}`);
        }
      }
    },
  },
  modules: [
    // Nuxt Content is only part of the build while it is the content source;
    // in strapi mode the module (and its sqlite runtime) is excluded.
    ...(contentSource === 'strapi' ? [] : ['@nuxt/content']),
    '@nuxt/eslint',
    '@nuxt/scripts',
    '@nuxt/image',
    '@primevue/nuxt-module',
    // '@nuxtjs/i18n',
    '@nuxtjs/sitemap',
  ],
  nitro: {
    // No explicit preset — Nitro auto-detects the hosting provider:
    //   Vercel CI:  'vercel' (nuxt build) / 'vercel-static' (nuxt generate)
    //   elsewhere:  'node-server' (nuxt build) / 'static' (nuxt generate)
    // so the same commands work on Vercel, Laravel Forge, any VPS, and local.
    // A host that needs something specific can set the NITRO_PRESET env var.
    prerender: {
      crawlLinks: process.env.NUXT_PUBLIC_SITE_MODE === 'production',
      // Only the static production build needs these pre-baked; it has no
      // server. Preview is real SSR behind server/middleware/basicAuth.ts, and
      // a route prerendered there would be served by the CDN as a static file,
      // never reaching Nitro and so never meeting the auth check.
      // /llms.txt comes from server/routes/llms.txt.get.ts and 404s outside
      // production, which would fail the prerender anyway.
      routes: process.env.NUXT_PUBLIC_SITE_MODE === 'production'
          ? ['/404', '/thank-you', '/llms.txt']
          : [],
      // Unpublished routes (shared/utils/hiddenRoutes.ts) must not be baked
      // from a crawled link
      ignore: ['/api', ...PRODUCTION_HIDDEN_ROUTES],
    },
  },
  primevue: {
    components: {
      include: [],
      prefix: '',
    },
    composables: {
      include: ['useConfirm'],
    },
    options: {
      ripple: true,
      unstyled: false,
      theme: {
        preset: primevuePreset,
        options: {
          cssLayer: {
            name: 'primevue',
            order: 'theme, base, primevue',
          },
          darkModeSelector: '.app-dark',
        },
      },
    },
  },
  routeRules: withSlashVariants({
    // Pages stay uncached: a static build bakes content in at build time, so a
    // cached HTML page would keep showing stale content after a redeploy until
    // the visitor hard-refreshed.
    '/**': {
      headers: {
        'cache-control': 'no-cache, no-store, must-revalidate',
        'pragma': 'no-cache',
        'expires': '0',
      },
    },
    // Static assets are content-hashed (or effectively immutable in practice),
    // so they can be cached hard without that freshness concern. Nitro matches
    // the most specific rule, so these override the blanket rule above for
    // these paths only. Without them every repeat visit re-downloads all JS,
    // CSS, images and fonts — what Lighthouse flags as "use efficient cache
    // lifetimes".
    '/_nuxt/**': {
      headers: {'cache-control': 'public, max-age=31536000, immutable'},
    },
    '/images/**': {
      headers: {'cache-control': 'public, max-age=31536000, immutable'},
    },
    '/videos/**': {
      headers: {'cache-control': 'public, max-age=31536000, immutable'},
    },
    '/fonts/**': {
      headers: {'cache-control': 'public, max-age=31536000, immutable'},
    },
  }),
  runtimeConfig: {
    // Private - server-side only (auto-mapped from NUXT_* env vars)
    // Read-only Strapi API token for content reads (strapi mode). Never
    // public: see app/composables/providers/strapiProvider.js.
    apiReadToken: '',
    basicAuthUser: 'water',
    basicAuthPass: 'melon',
    // Public - client-side accessible (auto-mapped from NUXT_PUBLIC_* env vars)
    public: {
      apiDomain: '',
      apiFormToken: '',
      contentSource,
      googleMapsApiKey: '',
      meilisearchHost: '',
      meilisearchSearchKey: '',
      meilisearchIndexPrefix: '',
      recaptchaSiteKey: '',
      siteUrl: '',
      siteName: 'My Site',
      siteMode: 'production',
      webmastersToken: '',
    },
  },
  scripts: {
    registry: process.env.NUXT_PUBLIC_SITE_MODE === 'production'
        ? {
          googleAnalytics: {
            id: process.env.GOOGLE_ANALYTICS_ID || '',
            scriptOptions: {
              // REQUIRED: without an explicit trigger, @nuxt/scripts v1.1+
              // treats registry entries as composable-config only and never
              // loads them globally (module.mjs templatePlugin skips entries
              // with no scriptOptions.trigger).
              trigger: 'onNuxtReady',
              // On SSG/static hosting there is no Nitro server: @nuxt/scripts
              // v1.1+ auto-bundles GA and proxies collect beacons through
              // /_scripts/p/**, which 404s on static hosts (S3/CloudFront,
              // static Vercel) and silently drops all analytics data.
              bundle: false,
              proxy: false,
            },
          },
          // googleTagManager: {
          //   id: process.env.GOOGLE_TAG_MANAGER_ID || '',
          // },
        }
        : {},
  },
  site: {
    url: process.env.NUXT_PUBLIC_SITE_URL || '',
    name: process.env.NUXT_PUBLIC_SITE_NAME || 'My Site',
  },
  sitemap: {
    enabled: process.env.NUXT_PUBLIC_SITE_MODE !== 'preview',
    credits: false,
    // No XSLT stylesheet: Chrome drops XSLT support (Chrome 158, Nov 2026) and
    // warns on every sitemap that uses one. Browsers show the raw XML instead;
    // search engines never used the stylesheet.
    xsl: false,
    // <lastmod> for pages served from /content: each JSON file's last commit
    // (scripts/content-lastmod.mjs; GITHUB_CONTENT_TOKEN on Vercel). These
    // entries merge into the prerendered ones by URL, so they list only the
    // routes the prerender hook adds. Strapi entries get theirs from
    // updatedAt, via composeSeoMeta's article:modified_time.
    async urls() {
      if (process.env.NUXT_PUBLIC_SITE_MODE !== 'production' || contentSource === 'strapi') return [];
      const {existsSync} = await import('node:fs');
      const {readdir, readFile} = await import('node:fs/promises');
      const {contentLastmod} = await import('./scripts/content-lastmod.mjs');
      const hasSlugPage = existsSync('./app/pages/[slug].vue');
      const filesIn = async (dir: string, toLoc: typeof routeFromSlug) => {
        const files = (await readdir(dir).catch(() => [])).filter((f) => f.endsWith('.json'));
        return Promise.all(files.map(async (f) => {
          const {path} = JSON.parse(await readFile(`${dir}/${f}`, 'utf-8'));
          return {file: `${dir.replace(/^\.\//, '')}/${f}`, loc: toLoc(slugFromPath(path))};
        }));
      };
      const entries = [
        ...(await filesIn('./content/pages', routeFromSlug)).filter(({loc}) => loc === '/' || hasSlugPage),
        ...await filesIn('./content/news', (slug) => `/news/${slug}`),
      ];
      return contentLastmod(entries);
    },
    exclude: [
      '/thank-you',
      '/404',
      '/403',
      '/llms.txt',
      // Unpublished routes (shared/utils/hiddenRoutes.ts)
      ...PRODUCTION_HIDDEN_ROUTES.flatMap((route) => [route, `${route}/**`]),
    ],
  },
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
});
