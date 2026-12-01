# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Pre-Coding Checklist (MANDATORY)

**Before writing ANY component, section, or partial, you MUST:**

1. **Read `tailwind.css`** — check all `@theme` variables and `@utility` classes. Use design tokens, NEVER arbitrary values like `text-[16px]` or `leading-[1.5]` when a token exists.
2. **Convert Figma pixel widths to fluid values** — layout elements use percentages (`w-2/5`, `lg:w-3/5`) or Tailwind fractions, NEVER fixed pixel widths like `w-[620px]` or `max-w-[700px]`. Only icons, dots, and tiny decorative elements may use fixed pixels.
3. **Use the correct font variant** — check `font.css` for available `@font-face` weights/styles before using a font. If a weight/style is missing, download it first.
4. **Check existing components** — scan `app/components/ui/` and `app/components/partials/` before building. Reuse existing components instead of writing inline markup.
5. **Import PrimeVue components explicitly** — auto-import is disabled (`include: []`, no prefix). Import from the package: `import {Button, Drawer} from 'primevue';` and use them unprefixed (`<Button>`, `<Drawer>`). Custom components are auto-imported without prefix.
6. **Template-first SFC order** — `<template>` on top, `<script>` below, `<style>` at bottom.

**If you skip this checklist, you WILL make mistakes that waste the developer's time.**

## Project Overview

**This repository is the template for every Orangesoft Nuxt site.** New projects are created by cloning it and running `npm install` (see `AGENTS.md` and the README's *Starting a new project* section), never by scaffolding a fresh Nuxt app and copying files across. `AGENTS.md` is the entry point for non-Claude tools and states instruction precedence; project process documents govern content and copy, never architecture.

**Infrastructure is fixed.** Hosting (Vercel only), build scripts, preview auth, `vercel.json`, CI, the setup wizard, the contact form and its providers, dependencies and `NUXT_PUBLIC_*` settings are not changed without the developer's approval. Read "Infrastructure is fixed" in `AGENTS.md` before any infrastructure work; `npm run check:boilerplate` enforces it in CI. Add an entry to `boilerplate-exceptions.json` only after the developer has explicitly approved that exact item when you asked (see `AGENTS.md`); never on your own.

This is a Nuxt 4 frontend application built as a content-driven website using Nuxt Content v3 for data management. The site uses PrimeVue for UI components, Tailwind CSS v4 for styling, and follows a JSON-based content architecture where all page content, menus, and site constants are stored in the `/content` directory.

## Development Commands

**Install dependencies:**
```bash
npm install
```

**Development server:**
```bash
npm run dev
# Runs on the project's fixed port: NUXT_DEV_PORT in .env
# (assigned by the setup wizard, hashed from the project name — default 3000)
```

**Dev server etiquette (applies to AI agents too):**

- **Always start the dev server with `npm run dev`** — never pass an ad-hoc `--port`. Every project has a stable port in `NUXT_DEV_PORT` so humans and agents share one known URL.
- **One dev server per project.** Nuxt enforces this with a lock — if it reports "Another Nuxt dev server is already running" with a PID and URL, connect to that URL instead of bypassing the lock.
- **Kill any server you started when you're done with it.** Background dev servers do not exit on their own.
- **`npm run dev:who`** lists every Node dev server on the machine (port, PID, start time, project directory) — use it to find and kill stragglers.

**Optional pretty dev URLs** (once per machine, `brew install caddy && brew services start caddy`), add per project to `~/Caddyfile`:
```
my-project.localhost {
  reverse_proxy 127.0.0.1:<NUXT_DEV_PORT>
}
```
`*.localhost` resolves to loopback in modern browsers with no /etc/hosts changes. If HMR misbehaves behind the proxy, allow the hostname via `vite.server.allowedHosts` in `nuxt.config.ts`.

**Build commands:**
```bash
npm run build              # Standard build
npm run build:preview      # Build for preview environment
npm run build:production   # Static generation for production
npm run generate           # Alias for static generation
```

**Preview production build:**
```bash
npm run preview
```

## Environment Modes

The application has three deployment modes controlled by `NUXT_PUBLIC_SITE_MODE`:

- **`preview`**: SSR with basic auth protection, uses native SQLite connector
- **`preview-local`**: Local development with SSR, no basic auth
- **`production`**: Static site generation (SSG), no basic auth

When in preview mode, basic auth credentials are required (configured via `NUXT_BASIC_AUTH_USER` and `NUXT_BASIC_AUTH_PASS`).

**Every site built from this boilerplate is hosted on Vercel.** Staging (`preview`) and production both deploy there; there is no other supported host. Don't add or prepare deployments elsewhere (Laravel Forge, a VPS, Cloudflare, Netlify, Docker) without the developer's approval. See "Infrastructure is fixed" in `AGENTS.md`.

The Nitro preset is not set in `nuxt.config.ts`: Nitro detects Vercel at build time, and a local build uses the Node presets. Never hardcode a preset or set `NITRO_PRESET` in a script.

| Where | `nuxt build` (SSR) | `nuxt generate` (SSG) |
|-------|--------------------|-----------------------|
| Vercel | `vercel` | `vercel-static` |
| Local machine (testing only) | `node-server` | `static` |

**The setup depends on Vercel.** On any other host these parts silently stop working:

- **Security headers**: CSP, `X-Frame-Options`, `Referrer-Policy` etc. exist only in `vercel.json`. Another host serves the site without them
- **Trailing slashes**: `vercel.json`'s `trailingSlash: false` folds `/path/` URLs
- **Deploys**: `.github/workflows/deploy-vercel-*.yml` trigger deployments through the Vercel API, and `vercel-build` is the build command Vercel runs
- **Workarounds written for Vercel's behaviour**: no root `middleware.ts` (double builds), redirect slash twins on static builds only (SSR function naming), no prerendering in preview (CDN would bypass basic auth), `GITHUB_CONTENT_TOKEN` for sitemap dates (shallow clone), and the SQLite connector choice (Node 24 runtime)

## Architecture

### Content Management System

The content source is switchable via `NUXT_PUBLIC_CONTENT_SOURCE` (`content` | `strapi`, default `content`; rebuild required to change — it controls module inclusion and prerendering):

- **`content`**: Nuxt Content v3 as a file-based CMS — JSON files in `/content`, editable via Nuxt Studio (the sandbox phase)
- **`strapi`**: Strapi v5 REST API at `NUXT_PUBLIC_API_DOMAIN` (production CMS; `@nuxt/content` is excluded from the build)

**All content fetching goes through the facade `app/composables/useContentData.js`** (`getPage(slug)`, `getNewsList()`, `getNewsArticle(slug)`, `getMenu(name)`, `getSiteConstants()`). Never call `queryCollection` or the Strapi API directly from a page/component — the facade dispatches to `providers/contentProvider.js` or `providers/strapiProvider.js`, both returning the same normalized shape (see `app/utils/contentNormalizers.js`). Test strapi mode locally with `npm run fixtures:strapi` + `npm run mock:strapi` (see the `strapi-api` skill).

**Strapi reads require a read-only API token — the Public role stays closed.** Every Strapi project's Public role grants nothing, so a strapi-mode site MUST be given `NUXT_API_READ_TOKEN`: in the Strapi admin, Settings → API Tokens → Create, type *Read-only* (or *Custom* with only `find`/`findOne` on the content types the site reads), unlimited duration, then set it in `.env` and in Vercel (every environment). It is private runtime config (`apiReadToken`), never `NUXT_PUBLIC_*`:
- the SSG build (`prerender:routes` hook and every prerendered page), SSR, and `/llms.txt` call Strapi directly with it
- client-side reads in an SSR build go through the Nitro proxy `server/routes/_cms/[...path].get.ts`, which adds it (allow-listed collections, GET only); a static build's client navigation reads prerendered payloads
- a strapi-mode production build fails fast without it rather than generating an empty site
- never "fix" a 403 by opening the Public role's `find`/`findOne` — create or fix the token instead
- the contact form's `NUXT_PUBLIC_API_FORM_TOKEN` is a separate token with only `create` on contact-submissions; it is public by design, so never reuse it for reads

**All JSON content must follow the Strapi JSON API structure** so the sandbox migrates losslessly. The sandbox contract:

- **Strict JSON only** — no Markdown files, no trailing commas (`JSON.parse` is used at build time)
- **Image/media fields** must be objects: `{ "url": "/path.jpg", "alternativeText": "..." }` — never plain strings, and when there is no media **omit the key** (never `{ "url": "" }`)
- **Component props** for images must be `Object`, not `String`
- **Template usage**: `:src="image?.url"` — never `:src="image"`
- **Every section type has a strict Zod schema** in `shared/schemas/sections.ts` (unknown keys fail the build). When adding a section, register it in `shared/schemas/sections.ts`, `useSectionRegistry.ts`, AND `SECTION_POPULATE` in `providers/strapiProvider.js`
- **Section `type` is the future Strapi component name**: type `hero-banner` becomes component `sections.hero-banner`
- **`path` fields**: `"/"` for the homepage, otherwise a bare kebab-case slug (`"about"`, `"news-1"`) — the slug↔path mapping lives in `shared/utils/contentSlug.ts` only
- **Rich text (`description` fields) is an HTML string** — maps to Strapi *Long text*, never Blocks
- **No reserved field names** in content JSON: `id`, `documentId`, `body`, `meta`, `stem`, `extension`, `createdAt`, `updatedAt` (and `publishedAt` only as the actual publish date)
- **No cross-file relations** — reference other entries by slug string if unavoidable; real relations are created at migration time
- **Menus nest at most 2 levels** (Strapi components cannot nest recursively)
- **Exceptions**: SVG icon paths and static assets (logos, favicons) stay as plain strings

Content files are stored in `/content`:

- **Pages**: `/content/pages/*.json` - Page content with sections array
- **News**: `/content/news/*.json` - News/blog articles
- **Site Constants**: `/content/site-constants/constants.json` - Company info, contact details, social media links
- **Menus**: Various menu JSON files (header-main-menu, header-additional-menu, footer-menu, legal-compliance-menu)

Content schemas are defined in `content.config.ts` using Zod for validation.

### Section-Based Page System

Pages are composed of sections defined in their JSON files. The `sections` array contains section objects with a `type` field that maps to components:

**Page flow:**
1. Page route fetches its page through the facade: `getPage(slug)` from `useContentData.js`. `/app/pages/index.vue` renders `/`; the `/app/pages/[slug].vue` catch-all renders every other content page (banner, title, description, then sections), so a page created in the CMS shows up without a route file of its own. Edit it when a project's pages need a different layout; delete it only if every page is built by hand, since CMS pages then 404. Every published page becomes a public URL, so don't use pages as internal-only data. Slugs are single-level (`about`), so nested URLs like `/about/team` need their own route
2. Page data includes a `sections` array with `type` fields (e.g., "hero-slideshow", "hero-banner")
3. Components are dynamically loaded via `useSectionRegistry()` composable
4. Registry maps section types to components: `/app/composables/useSectionRegistry.ts`
5. Section components live in: `/app/components/sections/`

**Adding new sections:**
1. Create component in `/app/components/sections/Section{Name}.vue`
2. Register in `/app/composables/useSectionRegistry.ts` with kebab-case key
3. Add its strict Zod schema in `shared/schemas/sections.ts`
4. Add its populate entry to `SECTION_POPULATE` in `app/composables/providers/strapiProvider.js`
5. Add section data to page JSON in `/content/pages/`

### Key Directories

- **`/app`**: Application code (components, composables, pages, plugins, utils)
  - `/app/components`: Vue components including sections, Header, Footer
  - `/app/composables`: Reusable composition functions
  - `/app/pages`: Route pages (file-based routing)
  - `/app/layouts`: Layout components (default.vue wraps Header/Footer around slot)
  - `/app/plugins`: Nuxt plugins for PrimeVue, Swiper, reCAPTCHA
  - `/app/utils`: Utility functions for SEO, HTML sanitization, content normalizers
- **`/content`**: JSON content files (pages, news, menus, site constants)
- **`/shared`**: Code used by both app and server: Zod schemas (`schemas/sections.ts`, `schemas/llmsConfig.ts`) and utils (`contentSlug.ts`, `hiddenRoutes.ts`, `llmsTxt.ts`)
- **`/server`**: Server-side code
  - `/server/routes/llms.txt.get.ts` — generates `/llms.txt` (see llms.txt under Built-in Features)
  - `/server/routes/_cms/[...path].get.ts` — Strapi read proxy for browser requests in strapi mode (adds `NUXT_API_READ_TOKEN`)
  - `/server/middleware/basicAuth.ts` — preview basic auth (see Basic Auth below)
- **`/scripts`**: Setup wizard (`init-project.sh`), design token import, Strapi fixtures/mock, `check-boilerplate.mjs`, `dev-who.mjs`
- **`/tests`**: Vitest unit tests
- **`/primevue`**: PrimeVue theme preset customization
- **`/public`**: Static assets

### UI Framework

**PrimeVue 4 + Tailwind CSS v4:**
- PrimeVue components use a custom preset (`primevuePreset.js`) based on Aura theme
- Component auto-import is disabled (`include: []`, `prefix: ''`) — import explicitly: `import {Button, Drawer} from 'primevue';`
- Tailwind configured via Vite plugin with `tailwindcss-primeui` integration
- Dark mode supported via `.app-dark` class selector
- For PrimeVue preset overrides and Swiper Element usage, see the `primevue-swiper` skill

### Custom CSS & Typography

The project defines custom Tailwind v4 utilities in `/app/assets/css/`. Always read the source files for current values — do not rely on values documented here as they may change.

**CSS files:**
- `tailwind.css` — custom breakpoints, typography utilities, container utility, base styles
- `font.css` — self-hosted Open Sans variable font (`/public/fonts/`)
- `transitions.css` — page, layout, and fade transition animations

**Custom breakpoints** (defined in `tailwind.css` via `@theme`):
- Standard: `sm`, `md`, `lg`, `xl`
- Additional: `xs` (large phones), `2xl` (wide desktop), `3xl` (ultra-wide)
- Read `/app/assets/css/tailwind.css` for actual pixel values

**Typography utility classes** — use these instead of Tailwind's default `text-*` sizes. All heading classes use responsive `clamp()` values:
- Headings: `text-heading-1` through `text-heading-6` (bold, responsive)
- Body: `text-large`, `text-medium` (body default), `text-small`
- UI: `text-button`, `text-caption` (italic)

`/dev/typography` (`/app/pages/dev/typography.vue`) shows every typography class and the PrimeVue components on one page — check it against Figma after a design token import. It is local and staging only: `/dev` is in `PRODUCTION_HIDDEN_ROUTES`, so production builds drop it from the router. Keep any other developer-only page under `/dev`.
- Read `/app/assets/css/tailwind.css` for actual sizes, line heights, and weights

**Custom `container` utility:** Centers content with responsive horizontal padding that increases at larger breakpoints. Use the `container` class instead of fixed-width containers.

**Page transitions** (defined in `transitions.css`):
- `page` — fade transition for page navigation
- `layout` — fade + grayscale transition for layout changes
- `fade` — generic fade transition for component animations

**Base styles:** Links (`<a>`) are styled with primary color + underline by default (excluding PrimeVue buttons). Lists (`<ul>`, `<ol>`) use `revert` list-style with left padding.

### Error Handling

**Global error page** (`/app/error.vue`):
- Renders custom `Error404` component for 404 errors
- Shows detailed error info (status, message, URL) for other errors
- In development: displays stack trace and debug info (environment, hydration state, SSR context)
- Provides "Go to Homepage" and "Clear Error & Redirect" buttons
- Applies SEO meta tags to error pages via `composeSeoMeta()`

**404 component** (`/app/components/Error404.vue`):
- Custom 404 page with user-friendly messaging
- Used by `error.vue` when `error.statusCode === 404`

**Error pages must never be indexed or leak internals** (a stale-chunk failure after a redeploy renders `error.vue` client-side under HTTP 200, and Google has indexed such error pages as the site's search snippet):
- `error.vue` sets `<meta name="robots" content="noindex">` via `useHead` on every render — keep it when redesigning the error page
- Raw error internals (status message, error message, URL, stack) render in development only; production shows a generic friendly message, and the SEO meta description is always generic
- `experimental.emitRouteChunkError: 'automatic'` is pinned in `nuxt.config.ts` so browsers reload instead of erroring when a redeploy invalidates hashed chunks

When creating new error handling:
- Use `createError({ statusCode: 404, statusMessage: 'Page not found' })` to trigger the error page
- The error page wraps in `<NuxtLayout>` so header/footer remain visible
- Use `clearError({ redirect: '/' })` to programmatically clear errors

### Built-in Features

**Global Search** (`Cmd+K` / `Ctrl+K`):
- Composable: `/app/composables/useSearchPopup.js` — manages search visibility state
- Components: `SiteSearchPopup.vue` (dialog, debounced search-as-you-type) + `SiteSearchResult.vue` (results)
- Keyboard shortcut registered globally on client-side
- Uses `useState('searchVisible')` for cross-component reactivity
- When extending search, use the existing composable — don't create a new one
- Results are powered by Meilisearch (see below), not Nuxt Content or the Strapi API directly

**Meilisearch Integration:**
- Composable: `/app/composables/useMeilisearch.js` — `search(query, { type?, limit?, locale? })` queries Meilisearch directly from the browser
- Requires `NUXT_PUBLIC_MEILISEARCH_HOST`, `NUXT_PUBLIC_MEILISEARCH_SEARCH_KEY`, `NUXT_PUBLIC_MEILISEARCH_INDEX_PREFIX` — returns `[]` with a console warning when unset, so it's a safe no-op until configured
- Content is indexed by the `strapi-meilisearch-sync` plugin (`search-sync`) on the Strapi side — content-type mapping, routes, and field flattening are configured entirely in the Strapi admin (Search Sync tab), not in this codebase
- The Strapi admin generates the search-only key and index prefix (Settings tab) — copy those into the env vars above
- The composable does no content-type filtering by default since indexed content types vary per project — pass `type` only when you need to scope results
- When adding the Meilisearch host to CSP, add it to `connect-src` in `vercel.json` (browser calls it directly)

**Contact form** (`/app/components/partials/ContactForm.vue`):

How email delivery works:
- The form posts to **`notify.yunism.my`, Orangesoft's webform-notification service** (repo `orange-soft/webform-notification`, a Laravel API). It is a separate application, not part of this repository; usually it isn't on this machine, and even when it is, a project agent does not change it. Don't replace it with another mail provider (see "Infrastructure is fixed" in `AGENTS.md`)
- It sends email only and stores nothing. Each website form has its own endpoint in that service, `POST https://notify.yunism.my/api/webform/<webform-name>`, built by the developer as a Laravel controller + email template. The controller defines, per form:
  - the **recipients** (to, bcc) and the sender address/name
  - the **reCAPTCHA secret**, which must pair with this site's `NUXT_PUBLIC_RECAPTCHA_SITE_KEY`
  - the **allowed origins** (CORS): the site's production and staging domains, plus the local dev URL
  - the **validation rules**, i.e. which fields are required and what they're called
- Requests carry the service's Bearer token (keep it as it is in `ContactForm.vue`). Responses: `200 {"message": "Notification submitted successfully."}`, `422 {"message", "errors"}` for invalid fields, `500 {"message"}` otherwise. The same email submitting twice within 10 seconds is rejected as a duplicate

What to do in a new project (ask the developer, never guess):
- **The webform name.** Set `WEBFORM_NAME` at the top of `ContactForm.vue`. It is empty in the boilerplate, and the form shows "not connected yet" without sending anything until it is set. The developer creates the webform on the service and gives you its name. `npm run check:boilerplate` warns while it is empty
- **The fields.** The payload keys must match that webform's validation rules exactly; adding or renaming a form field needs the same change on the service
- **Allowed origins.** Give the developer this project's local dev URL (`http://localhost:<NUXT_DEV_PORT>`, not 3000) plus staging and production domains, or submissions fail with a CORS error
- **reCAPTCHA.** Set `NUXT_PUBLIC_RECAPTCHA_SITE_KEY` to the key paired with the webform's secret

The `recipient` field (important):
- In most webforms on the service, a `recipient` in the request **replaces** the configured recipients. `ContactForm.vue` therefore sends `recipient: 'noreply@webmasters.my'` only outside production (local and preview), so test submissions never reach the client, and sends no `recipient` in production, so real enquiries go to the recipients configured on the service
- Never send `recipient` in production, and never put a client's address in it to "set up" delivery. Recipients are changed on the service by the developer

Behaviour:
- reCAPTCHA v2 is required. On success the visitor goes to `/thank-you`; on failure the service's message (or a generic one) shows under the form and the input is kept
- The submission is also stored in Strapi only when the content source is `strapi` and `NUXT_PUBLIC_API_FORM_TOKEN` is set (see Environment Variables). Strapi's contact-submission collection (from the Strapi boilerplate) stores `name`, `email` and `message`

**reCAPTCHA v2 Integration:**
- Plugin: `/app/plugins/recaptcha.client.js` — loads reCAPTCHA script dynamically (client-side only)
- Composable: `/app/composables/useRecaptcha.js` — manages instance lifecycle (initialize, getResponse, reset)
- Component: `/app/components/RecaptchaContainer.vue` — renders the reCAPTCHA widget
- Requires `NUXT_PUBLIC_RECAPTCHA_SITE_KEY` environment variable
- When adding reCAPTCHA to a form, use the existing composable:

```javascript
const { initialize, getResponse, reset, isReady } = useRecaptcha();
```

**llms.txt** (`/server/routes/llms.txt.get.ts`):
- Serves `/llms.txt` (llmstxt.org): a markdown site index for LLM crawlers — site name, an overview blockquote, then link lists grouped into sections
- Two layers: **auto** (pages + news from the active content source, using titles and `seo_settings.metaDescription`) and **curation** via the optional root-level `llms.config.json` — see `shared/schemas/llmsConfig.ts` for the schema
- `llms.config.json` is developer-curated repo config, NOT client content — it never migrates to Strapi/Nuxt Studio and is deliberately outside `/content`. It defines: the site overview (`description`), thematic sections (e.g. "Locations", "Promotions", "FAQs") whose links either reference a content page by slug (`{"page": "about"}`, title/URL/description auto-filled, each overridable) or are manual/external (`{"title", "url", "description"}`), an `optional` list for legal pages, and `includeNews` / `includeUncuratedPages` toggles for the auto sections
- **When building a real project, curate this file**: write a 2–4 sentence business overview, group key pages thematically with hand-written descriptions of what an LLM finds on each page, add crawler hints for volatile content ("offers rotate frequently — fetch directly rather than relying on cached content"), and include relevant external URLs (booking systems, shops, sister sites)
- Markdown rendering is the pure function `buildLlmsTxt()` in `shared/utils/llmsTxt.ts` (unit tested in `tests/llmsTxt.test.js`); the route only gathers inputs. An invalid `llms.config.json` fails the production build on purpose
- Production only (404 in preview modes, same posture as the sitemap); prerendered to a static file by `nuxt generate` via `nitro.prerender.routes` in `nuxt.config.ts`
- Reads whichever content source is active, mirroring the `prerender:routes` hook: content mode reads `/content/**.json` from the filesystem at build time, strapi mode fetches the API — no per-mode config needed
- Auto page entries follow the same rule as prerendering: slugs other than `/` are listed only while `/app/pages/[slug].vue` exists
- `public/robots.txt` carries a comment breadcrumb pointing to it (the setup wizard rewrites the domain)
- No `llms-full.txt` variant — add a second route later if a project needs full-content export

**HTML Sanitization** (`/app/utils/sanitizeHtml.js`):
- Strips all HTML tags and returns plain text content
- Use when rendering content in contexts that should not contain HTML (meta descriptions, plain text previews, search results)

```javascript
const plainText = sanitizeHtml(richHtmlContent);
```

### Security Headers (CSP)

Security headers are configured in `/vercel.json` and apply to all Vercel deployments. **When adding any external script, API, font, or iframe, you must update the CSP allowlists** — otherwise the resource will be silently blocked in production.

The project-specific domains (site URL in `Access-Control-Allow-Origin`, Strapi, Meilisearch, assets/CDN in the CSP, plus `Host`/`Sitemap` in `public/robots.txt`) are seeded by the setup wizard's Services step on `npm install` and kept in sync with `.env`. If a service URL changes later, update `.env`, `vercel.json`, AND `public/robots.txt` together — the Google/reCAPTCHA/org-tooling entries are shared infrastructure and stay as-is.

**CSP directives:**

| Directive | Purpose |
|-----------|---------|
| `default-src` | Fallback for all resource types |
| `script-src` | JavaScript sources (Google Maps, reCAPTCHA, GTM, GA). Keep `'wasm-unsafe-eval'`: Nuxt Content queries a WebAssembly SQLite database in the browser on client-side navigation, and pages fail to load without it |
| `connect-src` | API/fetch/XHR targets (Google Maps, Strapi, analytics) |
| `img-src` | Image sources (Google Maps, YouTube thumbnails, Strapi) |
| `style-src` | Stylesheet sources (Google Fonts) |
| `font-src` | Font file sources (Google Fonts) |
| `frame-src` | Iframe sources (Google reCAPTCHA) |

Read `/vercel.json` for the current allowlists.

**How to update CSP when adding a new external service:**
1. Identify which resource types the service needs (scripts, API calls, images, fonts, iframes)
2. Add the domain to the corresponding CSP directive(s) in `vercel.json`
3. Test in production — CSP violations only appear in the browser console, not in dev mode

**Other security headers configured:** `X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`, `Referrer-Policy`, `Permissions-Policy` — see `vercel.json` for values.

**Static asset caching:** Assets (js, css, images, fonts) are cached with long-term immutable caching. HTML files use must-revalidate.

### Hidden Routes (unpublished pages)

To keep a page off production while staging still shows it, add its path to `PRODUCTION_HIDDEN_ROUTES` in `shared/utils/hiddenRoutes.ts`. An entry covers everything under it (`'/solutions'` hides `/solutions/booking` too); delete the line to publish.

**Leaving a route out of `nitro.prerender.ignore` alone does not hide it.** The static host answers any path without a file with `404.html`, which boots the whole app, and the router renders the page in the browser (fetching its content from Strapi) while the response is still a 404. The one list therefore drives every guard:

- a `pages:extend` hook in `nuxt.config.ts` drops the pages from the router in **production builds** only, so their code is not even shipped and the URL behaves like any unknown path (designed 404, no console errors); staging, preview and local keep the pages
- `nitro.prerender.ignore` and `sitemap.exclude` in `nuxt.config.ts`
- `/llms.txt` (`buildLlmsTxt` leaves hidden pages and news out)

**Prefer this over a route middleware.** A global middleware that aborts navigation also works, but it still ships the page code and logs a Nuxt startup error (`NUXT_E1005`) on every direct visit.

**The `/app/pages/[slug].vue` catch-all** runs the same guard before fetching, or it would render a hidden URL whose page was dropped from the router (when a content page shares the slug). Keep it if you rewrite the file:

```javascript
import {isHiddenRoute} from '~~/shared/utils/hiddenRoutes';

if (config.public.siteMode === 'production' && isHiddenRoute(route.path)) {
  throw createError({statusCode: 404, statusMessage: 'Page not found'});
}
```

### SEO & Schema.org

- Composables in `/app/composables/useSchemaOrg.js` generate structured data
- `composeSeoMeta()` utility creates meta tags from page data
- Sitemap automatically generated (disabled for preview mode)
- Sitemap `<lastmod>` is real dates only, never the build time (Google stops trusting lastmod that changes on every deploy):
  - Strapi entries: their `updatedAt`, which `composeSeoMeta()` writes as `article:modified_time`; the sitemap module reads that tag while prerendering. A new detail fetch must request `updatedAt` in its `fields`
  - Content files: each JSON file's last commit, from `scripts/content-lastmod.mjs` via `sitemap.urls` in `nuxt.config.ts`. Local builds read git history; Vercel's clone is shallow, so it asks GitHub's API with `GITHUB_CONTENT_TOKEN` (fine-grained, read-only Contents on the repo). Without the token those pages have no `<lastmod>`; the build never fails over it. `VERCEL_DEEP_CLONE` is not an alternative: it made Vercel fail to clone
  - A new content collection with its own route needs adding to the `sitemap.urls` list, mirroring the `prerender:routes` hook
- Schema.org types: LocalBusiness, Organization, WebsiteSchema

### Basic Auth (preview protection)

**Implemented in `/server/middleware/basicAuth.ts` — Nitro server middleware:**
- Runs only when `NUXT_PUBLIC_SITE_MODE` is a preview mode; production and `preview-local` return immediately
- Credentials from `NUXT_BASIC_AUTH_USER` / `NUXT_BASIC_AUTH_PASS`; with either unset it is a no-op
- Skips `/api/`, `/_nuxt/` and any path with a file extension
- Runs inside the Nitro server bundle, so it protects every request that Nitro handles on Vercel

**Never add a root `middleware.ts` or a `proxy.ts` registered through `proxy.entrypoint`.** Vercel runs the entire build command *twice* per deployment — two full builds and two full prerender passes — for any project that carries routing middleware. The filename and the registration method make no difference: `middleware.ts`, `middleware.ts` with `runtime: 'nodejs'`, and `proxy.ts` with `proxy.entrypoint` were each tested and each double-built. Only having none at all builds once.

**Preview must not prerender anything.** Nitro middleware runs only when Nitro handles the request, so a route prerendered in preview is served by the CDN as a static file and never meets the auth check. `nitro.prerender.routes` is therefore gated on production — keep it that way when adding a route to the list.

## Important Configuration Notes

- **Node version**: 24.12.0 (specified in `.nvmrc`)
- **TypeScript**: Configured for both root and server directories
- **Vercel deployment**: Vercel is the only host. It runs the `vercel-build` script, which switches between SSR and SSG based on `NUXT_PUBLIC_SITE_MODE`; Nitro detects the Vercel preset itself (see Environment Modes)
- **Content SQLite**: Uses `better-sqlite3` for production, `native` for preview (Vercel Node 24 compatibility)
- **Cache headers**: All routes have cache disabled via `routeRules` in nuxt.config.ts
- **Redirects and trailing slashes**: put old-site redirects in `routeRules` (`'/old-path': {redirect: {to: '/new', statusCode: 301}}`); `withSlashVariants()` gives each one a `/old-path/` twin so a static build answers it with a real 301 instead of the prerendered meta-refresh file, and `vercel.json`'s `trailingSlash: false` folds every other `/path/`. The twins are added on **production (static) builds only** — never on a server build: Vercel's SSR preset names one function per route with the slash dropped, so `/old` and `/old/` collide and the deploy fails with `EEXIST: file already exists, symlink './__fallback.func' -> '.../functions/<route>.func'`. Reproduce a staging build locally with `NUXT_PUBLIC_SITE_MODE=preview NITRO_PRESET=vercel npx nuxi build`
- **Security headers**: CSP, CORS, and other headers configured in `vercel.json` (see Security Headers section)
- **i18n**: not installed, but `nuxt.config.ts` keeps commented-out `i18n` config and module entries as the template. To add multi-language support: `npm install @nuxtjs/i18n`, uncomment `'@nuxtjs/i18n'` in `modules` and the `i18n` config block, then create locale files under `/i18n/locales/`. Meilisearch indexes are already locale-aware (`<prefix>_<locale>`)

## Environment Variables

Key environment variables (see `.env.example`):

- `NUXT_PUBLIC_SITE_URL`: Full site URL
- `NUXT_PUBLIC_SITE_NAME`: Site name
- `NUXT_PUBLIC_SITE_MODE`: Deployment mode (preview/preview-local/production)
- `NUXT_PUBLIC_CONTENT_SOURCE`: Content source (`content` = Nuxt Content JSON + Nuxt Studio, `strapi` = Strapi v5 API). Orthogonal to `NUXT_PUBLIC_SITE_MODE`; rebuild required to change
- `NUXT_PUBLIC_API_DOMAIN`: Strapi API domain (content fetching in strapi mode; form submissions in all modes)
- `NUXT_API_READ_TOKEN`: Strapi read-only API token, private (never `NUXT_PUBLIC_`). Required in strapi mode: every content read (SSG build, SSR, `llms.txt`, the `/_cms` proxy) authenticates with it, and a strapi-mode production build fails without it
- `NUXT_PUBLIC_API_FORM_TOKEN`: Strapi token with only `create` on contact-submissions (used by `submitContactForm()`); public by design, never give it read permissions. Leave it empty until the contact-submissions collection exists: the contact form always sends the email via `notify.yunism.my`, and also stores the submission in Strapi only when `NUXT_PUBLIC_CONTENT_SOURCE=strapi` and this token is set (`isContactStorageEnabled()`)
- `NUXT_PUBLIC_RECAPTCHA_SITE_KEY`: reCAPTCHA v2 site key
- `NUXT_PUBLIC_GOOGLE_MAPS_API_KEY`: Google Maps API key
- `NUXT_PUBLIC_MEILISEARCH_HOST`: Meilisearch host (see Meilisearch Integration)
- `NUXT_PUBLIC_MEILISEARCH_SEARCH_KEY`: Meilisearch search-only key (generated in Strapi admin)
- `NUXT_PUBLIC_MEILISEARCH_INDEX_PREFIX`: Index prefix configured in Strapi admin (indexes are named `<prefix>_<locale>`)
- `GOOGLE_ANALYTICS_ID`: GA4 measurement ID (production only)
- `GOOGLE_TAG_MANAGER_ID`: GTM container ID (production only)
- `NUXT_PUBLIC_WEBMASTERS_TOKEN`: Org feedback widget (`tools.webmasters.my`), loaded outside production only
- `GITHUB_CONTENT_TOKEN`: Read-only GitHub token for sitemap `<lastmod>` dates on Vercel (see SEO & Schema.org)
- `NUXT_DEV_PORT`: Fixed local dev-server port, set by the setup wizard
- `NUXT_BASIC_AUTH_USER/PASS`: Basic auth credentials for preview

## CRITICAL: Always Use Design Token Utility Classes

**NEVER use arbitrary Tailwind values when a design token utility class exists.** Always read `tailwind.css` for available `@utility` classes before writing any styling.

| Instead of | Use |
|-----------|-----|
| `text-[16px] leading-[1.5] font-normal` | `text-medium` |
| `text-[14px] leading-[1.5] font-normal` | `text-small` |
| `text-[12px]` | `text-extra-small` |
| `text-[16px] font-medium` | `text-button` |
| `text-[14px] font-medium` | `text-label` |
| `text-[48px]` or similar heading sizes | `text-heading-1` through `text-heading-6` |
| `font-['Cormorant_Garamond'] text-[84px]` | `text-th-display` |
| Arbitrary spacing like `gap-[16px]` | Token spacing: `gap-16` |

This applies to **all components** — UI, partials, sections, layouts. The design tokens exist to match the Figma design system. Using arbitrary values defeats the purpose and creates inconsistency.

## Vue SFC Block Order

Vue Single File Components must use **template-first order**:

1. `<template>` on top
2. `<script setup>` below it
3. `<style>` at the bottom

Never place `<script setup>` above `<template>`. This applies to all `.vue` files in the project.

```vue
<!-- Correct -->
<template>
  <div>...</div>
</template>

<script setup>
// ...
</script>

<style scoped>
/* ... */
</style>
```

```vue
<!-- Wrong — script must not come before template -->
<script setup>
// ...
</script>

<template>
  <div>...</div>
</template>
```

## Common Patterns

**Querying content** (always via the facade — works in both content modes):
```javascript
import {getPage, getMenu, getSiteConstants} from '~/composables/useContentData.js';

const {data: page} = await getPage('home');          // throws 404 if missing
const {data: menu} = await getMenu('footer-menu');
const {data: constants} = await getSiteConstants();
```

**Dynamic section rendering:**
```vue
<component :is="getSectionComponent(section.type)" :section="section"/>
```

**SEO setup:**
```javascript
useSeoMeta(composeSeoMeta(page.value));
```

**Rich text fields as HTML:**
Every field that is rich text in the CMS (a CKEditor / rich text field in Strapi) must be rendered with `v-html`, never with text interpolation `{{ }}`. This is about the field's type, **not its name**: `description` is the common case, but fields like `inclusions`, `activities`, `quote`, `info`, `address`, `content` or `overview` are rich text too. Interpolating one prints its `<p>` wrapper as literal text as soon as an editor saves it.
```vue
<!-- ✅ Correct -->
<div v-if="section.description" v-html="section.description" class="rich-text text-medium text-body" />
<div v-if="inclusions" v-html="inclusions" class="rich-text text-body-small text-body" />

<!-- ❌ Wrong -->
<p>{{ section.description }}</p>
<span>{{ inclusions }}</span>
```
- Check the field's type in the CMS schema (e.g. `customField: plugin::ckeditor5.CKEditor` in Strapi) whenever you render a field, whatever it's called.
- Use a block element (`<div>`) as the `v-html` host. CKEditor output contains `<p>`/`<ul>`, which are invalid inside `<p>` or `<span>`.
- Give every `v-html` host the `rich-text` class (`tailwind.css`). Without it, editor headings (Heading 1–6) render at body size because of Tailwind's reset. It sizes them a few steps down the heading scale (Heading 1 = `text-heading-4`), so they stay below the page title. Don't style `h1`–`h6` globally instead: page titles and component headings use the same tags and need different sizes.
- Exception: previews that deliberately show plain text (e.g. a clamped excerpt) may use `{{ stripHtml(field) }}`.

This applies to section components, card components and any other component that renders CMS content, so rich text (`<strong>`, `<em>`, `<a>`, `<br>`, lists) renders correctly.

---

## Skills Reference

Detailed documentation for specialized workflows is available as on-demand skills. These are loaded automatically when relevant, or can be invoked manually:

| Skill | Trigger | Content |
|-------|---------|---------|
| **`figma-workflow`** | Figma URLs, "convert design", "design tokens" | Full Figma-to-Nuxt workflow, MCP tools, best practices, responsive rules, token mapping |
| **`component-docs`** | "document component", "update README" | README format, screenshot conventions, grouping rules |
| **`primevue-swiper`** | "PrimeVue preset", "Swiper", "carousel" | PrimeVue preset overrides, Swiper Element patterns, custom pagination |
| **`strapi-api`** | "Strapi", "API query", "populate" | Selective populate, performance rules, caching, adding content types |
| **`prerender-routes`** | "prerender", "SSG routes", "new collection" | Route registration hook, Phase 1/2 strategies, adding collections |
