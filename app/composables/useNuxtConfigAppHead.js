export function useNuxtConfigAppHead() {
  const SITE_TITLE = process.env.NUXT_PUBLIC_SITE_NAME || 'My Site';
  const SITE_DESCRIPTION = process.env.NUXT_SITE_DESCRIPTION || '';

  const head = {
    charset: 'utf-8',
    viewport: 'width=device-width, initial-scale=1',
    title: SITE_TITLE,
    meta: [
      {name: 'apple-mobile-web-app-title', content: SITE_TITLE},
      {name: 'description', content: SITE_DESCRIPTION},
      {name: 'image', content: '/logo.png'},
      {property: 'og:title', content: SITE_TITLE},
      {property: 'og:description', content: SITE_DESCRIPTION},
      {property: 'og:type', content: 'website'},
      {property: 'og:image', content: '/logo.png'},
    ],
    link: [
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '96x96',
        href: '/favicon-96x96.png',
      },
      {rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg'},
      {rel: 'icon', type: 'image/x-icon', href: '/favicon.ico'},
      {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: '/apple-touch-icon.png',
      },
      {rel: 'manifest', href: '/site.webmanifest'},
      {rel: 'shortcut icon', href: '/favicon.ico'},
    ],
    script: [
      ...(process.env.NUXT_PUBLIC_SITE_MODE !== 'production' && process.env.NUXT_PUBLIC_WEBMASTERS_TOKEN ? [
        {
          src: `https://tools.webmasters.my/embed/widget.js?token=${process.env.NUXT_PUBLIC_WEBMASTERS_TOKEN}`,
          body: true,
          defer: true,
        },
      ] : []),
    ],
  };

  // Add noindex, nofollow in preview mode
  if (process.env.NUXT_PUBLIC_SITE_MODE !== 'production') {
    head.meta.push({ name: 'robots', content: 'noindex, nofollow, noarchive, nosnippet, noodp, noydir, noimageindex, notranslate' });
  }

  return {head};
}
