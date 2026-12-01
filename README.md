# Nuxt 4 Boilerplate

A production-ready Nuxt 4 frontend application with a comprehensive design-to-code workflow and flexible CMS architecture.

## 🎯 Project Overview

This is a modern, content-driven website built with Nuxt 4, designed for seamless Figma-to-code workflows and flexible content management. The project follows a two-phase CMS strategy:

**Phase 1 (Current)**: File-based content with **Nuxt Content v3**
**Phase 2 (Target)**: Headless CMS with **Strapi** integration

## 🛠️ Tech Stack

### Core Framework
- **Nuxt 4.4.2** - Vue.js meta-framework with SSR/SSG capabilities
- **Vue 3.5** - Progressive JavaScript framework
- **Vue Router 5** - Official router for Vue.js

### UI & Styling
- **PrimeVue 4.5** - Rich component library with custom Aura preset
- **Tailwind CSS v4** - Utility-first CSS framework
- **Swiper 12** - Modern touch slider with web components

### Content Management
- **Nuxt Content v3** *(Temporary)* - File-based CMS for rapid prototyping
- **Strapi** *(Target)* - Headless CMS for production content management

### Development & Build
- **TypeScript** - Type-safe development
- **Vite** - Next-generation frontend tooling
- **Zod v4** - TypeScript-first schema validation

### SEO & Analytics
- **Nuxt Sitemap** - Automatic sitemap generation
- **Google Analytics 4** - Web analytics (production only)
- **Google Tag Manager** - Tag management system
- **Schema.org** - Structured data for search engines

### Design Integration
- **Figma MCP** - Model Context Protocol for design-to-code workflow
- Design system extraction and component mapping

## 📊 CMS Strategy: Two-Phase Approach

### Phase 1: Nuxt Content (Current)

**Purpose**: Rapid prototyping and initial development
**Data Source**: JSON files in `/content` directory
**Query Pattern**:
```javascript
// Pages and components always use the facade, whatever the content source
import {getPage} from '~/composables/useContentData.js';

const {data: page} = await getPage('home');
```

**Content Structure**:
```
/content
├── pages/                    # Page content with sections array
├── news/                     # News/blog articles
├── header-main-menu/         # Navigation menus (one folder per menu)
├── header-additional-menu/
├── footer-menu/
├── legal-compliance-menu/
└── site-constants/           # Company info, contact details, social links
```

**Advantages**:
- ✅ No backend setup required
- ✅ Version control for content (Git)
- ✅ Fast local development
- ✅ Type-safe with Zod schemas

**Limitations**:
- ❌ No admin UI for content editors
- ❌ Not scalable for large content teams
- ❌ Limited dynamic content capabilities

### Phase 2: Strapi Integration (Target)

**Purpose**: Production content management with headless CMS
**Data Source**: Strapi API via REST/GraphQL
**Switching**: set `NUXT_PUBLIC_CONTENT_SOURCE=strapi` and rebuild. Pages keep calling the same facade (`getPage`, `getNewsList`, `getMenu`, …); `app/composables/useContentData.js` dispatches to `providers/strapiProvider.js` instead of `providers/contentProvider.js`, and both return the same normalized shape.

**API Domain**: Configured via `NUXT_PUBLIC_API_DOMAIN`, read with `NUXT_API_READ_TOKEN`

**Advantages**:
- ✅ Admin panel for content editors
- ✅ Media library management
- ✅ Role-based access control
- ✅ Webhooks and automation
- ✅ Multi-language support
- ✅ Content versioning and workflow

### Migration Roadmap

**Step 1**: Maintain parallel schemas
- Keep Nuxt Content schemas in `content.config.ts`
- Create matching Strapi content types

**Step 2**: Data facade (already in place)
- `app/composables/useContentData.js` with `providers/contentProvider.js` and `providers/strapiProvider.js`
- Selective populate per section in `SECTION_POPULATE`

**Step 3**: Adapter layer (already in place)
- `app/utils/contentNormalizers.js` gives both sources the same shape
- Test strapi mode locally with `npm run fixtures:strapi` + `npm run mock:strapi`

**Step 4**: Gradual migration
- Migrate content type by type (pages → news → menus)
- Test each migration thoroughly
- Keep rollback capability

**Step 5**: Final cutover
- Switch environment variable `NUXT_PUBLIC_API_DOMAIN`
- **Create a read-only Strapi API token and set `NUXT_API_READ_TOKEN`** (local `.env` and Vercel). Mandatory: Strapi's Public role stays closed, so the SSG build cannot read content without it. See "Strapi reads require a read-only API token" in `CLAUDE.md`
- Remove Nuxt Content dependencies
- Archive `/content` directory

## 🚀 Quick Start

### Prerequisites
- Node.js 24.12.0 (see `.nvmrc` — use `nvm use` to switch)
- npm/pnpm/yarn/bun

### Starting a new project (read this first)

This repository is a **template**. A new site is a clone of it, never a fresh
`nuxi init` with files copied across afterwards. Retrofitting the boilerplate
into an independently scaffolded project has needed a rebuild every time.

```bash
git clone git@github.com:orange-soft/nuxt4-boilerplate.git my-project
cd my-project
git remote rename origin boilerplate          # keep it: lets you pull upstream fixes
git remote add origin git@github.com:orange-soft/my-project.git
npm install                                   # runs the setup wizard
git push -u origin master
```

`npm install` launches the setup wizard when a terminal is attached. In a
non-interactive shell (a coding agent, CI) it prints instructions and exits
cleanly; run `npm run init-project` later or copy `.env.example` to `.env`.

**If an AI agent will start the project for you**, paste this into the
AGENTS.md (or equivalent) that the agent reads *before* it sees the codebase.
An agent working in an empty folder scaffolds from scratch unless told
otherwise, and by then it is too late:

```markdown
## New Nuxt sites start from the boilerplate

Every Nuxt site is created by cloning git@github.com:orange-soft/nuxt4-boilerplate.git
into the project folder, then running `npm install`. Never `nuxi init`, never
`npm create nuxt`, never hand-write package.json or nuxt.config.ts.
After cloning, read AGENTS.md and CLAUDE.md in the clone; they take precedence
over this file for anything about code structure, styling or content model.
```

The repository is also usable via GitHub's **Use this template** button once
it is marked as a template repository (Settings → General → Template repository).
Leave **Include all branches** unticked — it is off by default and copies only
`master`, which is all a new project needs.

The boilerplate has no Dependabot config on purpose: GitHub templates copy
every file, so one here would make Dependabot open update PRs and
`dependabot/*` branches on every new repo before setup even runs. Dependencies
are updated through the monthly patching routine instead.

### Installation

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Configure required variables in .env:
# - NUXT_PUBLIC_SITE_URL
# - NUXT_PUBLIC_SITE_NAME
# - NUXT_PUBLIC_SITE_MODE (preview/preview-local/production)
```

### Development

```bash
# Start dev server at http://localhost:<NUXT_DEV_PORT> (set by the setup wizard)
npm run dev
```

### Build & Deploy

```bash
# Preview build (SSR with basic auth)
npm run build:preview

# Production build (SSG)
npm run build:production
# or
npm run generate

# Preview production build locally
npm run preview
# or
npx serve .output/public
```

## 🎨 Figma-to-Nuxt Workflow

This project is optimized for design-to-code workflows using Figma MCP. Follow these steps when starting with a Figma design:

### Step 1: Extract Design System
```
Prompt: "Extract design tokens from [Figma URL]"
```
Claude will use `get_variable_defs` to extract colors, spacing, typography, and other design tokens from the Figma file.

### Step 2: Search for Components
```
Prompt: "Search design system for button components"
```
Claude will use `search_design_system` to find existing components in Figma libraries.

### Step 3: Get Component Context
```
Prompt: "Get design context for [Figma component URL]"
```
Claude will use `get_design_context` to retrieve component code, screenshot, and metadata.

### Step 4: Adapt to Project Stack
The reference code from Figma (React + Tailwind) will be automatically adapted to:
- Vue 3 Composition API
- PrimeVue components (where applicable)
- Project's Tailwind configuration
- SSR compatibility

### Step 5: Implement Section Components
New sections are added to the section-based page system:
1. Create component in `/app/components/sections/Section{Name}.vue`
2. Register in `/app/composables/useSectionRegistry.ts`
3. Add section data to page JSON in `/content/pages/`

**See `.claude/skills/figma-workflow/SKILL.md` for comprehensive Figma workflow documentation.**

## 🎨 Design Token Import

This boilerplate includes an automated script that reads Figma-exported design token JSON files and configures the project's colors, typography, fonts, and PrimeVue theme — so new projects can go from Figma to code-ready in one command.

### How It Works

The script reads token files from the `design-tokens/` directory and updates:

| File | What gets updated |
|---|---|
| `app/assets/css/tailwind.css` | Color palettes, semantic tokens, typography `clamp()` values, base font-family |
| `app/assets/css/font.css` | `@font-face` declarations for heading and body fonts |
| `primevue/primevuePreset.js` | PrimeVue `primary`, `secondary`, and `surface` color scales |
| `public/fonts/` | Auto-downloaded `.woff2` font files from Google Fonts |

### Setup

**1. Export tokens from Figma**

In your Figma file, go to the Variables panel and export these as JSON:

| Export | Description | Example filename |
|---|---|---|
| **Primitive colors** | Full color palette scales (50–950) | `Mode 1.tokens 2.json` |
| **Semantic colors** | Purpose-based tokens (text, button, border, background, states) | `Mode 1.tokens.json` |
| **Typography (Desktop)** | Font families, weights, and desktop font sizes | `Typography/Desktop.tokens.json` |
| **Typography (Mobile)** | Font families, weights, and mobile font sizes | `Typography/Mobile.tokens.json` |

**2. Place files in `design-tokens/`**

```
design-tokens/
├── config.json                    # Palette-to-PrimeVue mapping (edit this)
├── Mode 1.tokens.json             # Semantic tokens
├── Mode 1.tokens 2.json           # Primitive palettes
└── Typography/
    ├── Desktop.tokens.json
    └── Mobile.tokens.json
```

**3. Configure `design-tokens/config.json`**

Map your Figma palette names to PrimeVue theme roles:

```json
{
  "primevue": {
    "primary": "Orange",
    "secondary": "Gold",
    "surface": "Neutrals"
  },
  "semantic": "Mode 1.tokens.json",
  "primitives": "Mode 1.tokens 2.json",
  "typography": {
    "desktop": "Typography/Desktop.tokens.json",
    "mobile": "Typography/Mobile.tokens.json"
  }
}
```

- **`primary`** — The main action color palette. Maps to PrimeVue's `primary` scale, used by all PrimeVue buttons, links, and focus rings. Available as `text-primary`, `bg-primary-100`, etc.
- **`secondary`** — The secondary brand color palette. Maps to PrimeVue's `secondary` scale. Available as `text-secondary`, `bg-secondary-200`, etc.
- **`surface`** — The neutral palette for backgrounds and text. Maps to PrimeVue's `surface` scale, used by all PrimeVue component backgrounds, borders, and text colors.

**4. Run the import script**

```bash
npm run import-tokens
```

The script will:
1. Parse all token files
2. Download heading and body fonts from Google Fonts (as `.woff2` subsets)
3. Generate `@font-face` declarations in `font.css`
4. Populate color palettes and semantic tokens in `tailwind.css`
5. Calculate responsive `clamp()` typography values from mobile/desktop sizes
6. Update PrimeVue preset with mapped palette scales

**5. Verify**

```bash
npm run dev
# Visit /dev/typography — check fonts, type scale and PrimeVue component colors
```

### What Gets Generated

**Tailwind utility classes from primitive palettes:**
```css
/* Usage examples */
text-orange-600    /* Primary action color */
bg-gold-100        /* Light gold background */
border-green-900   /* Dark green border */
bg-neutrals-50     /* Light neutral background */
```

**Tailwind utility classes from semantic tokens:**
```css
/* Text */
text-headings       /* Heading text color */
text-body           /* Body text color */
text-placeholder    /* Placeholder text color */
text-badge          /* Badge text color */

/* Buttons */
bg-btn-hover        /* Button hover background */
bg-btn-tag          /* Tag button background */
text-btn-text       /* Button text color */
border-btn-outline  /* Outline button border */

/* Backgrounds */
bg-light-1          /* Light background variant 1 */
bg-dark-1           /* Dark background variant 1 */

/* Borders */
border-border-grey  /* Grey border color */

/* States */
text-success        /* Success state */
text-error          /* Error state */
text-warning        /* Warning state */
text-info           /* Info state */
```

**Typography with responsive `clamp()` values:**
```css
text-heading-1      /* clamp(mobile, vw, desktop) — heading font */
text-heading-2
text-heading-3
text-heading-4
text-heading-5
text-heading-6
text-large          /* Body large */
text-medium         /* Body default */
text-small          /* Body small */
text-button         /* Button text */
text-button-header  /* Header button text */
text-caption        /* Caption (italic) */
```

### Figma Variable Naming Guidelines

To avoid conflicts with Tailwind and PrimeVue, follow these rules when naming variables in Figma:

**Avoid these names as standalone token names:**
- `Primary`, `Secondary`, `Surface` — reserved by PrimeVue

**What to do instead:**
- `Button/Primary` and `Button/Secondary` are fine — the script maps these to PrimeVue's `primary` and `secondary` scales automatically
- For other categories, use descriptive names: `Border/Gold` instead of `Border/Primary`, `Icons/Default` instead of `Icons/Primary`

**The `🌟` emoji on palette shades** (e.g., `Orange/600🌟`) marks the key shade. The script uses this to set PrimeVue's `primary.color`. If no emoji is found, it defaults to shade `600`.

**Icons category is skipped** — icon colors are baked into SVG exports from Figma, not applied via CSS.

### Re-importing After Design Changes

When the designer updates tokens and re-exports:

1. Replace the token files in `design-tokens/`
2. Run `npm run import-tokens` again
3. The script overwrites `tailwind.css`, `font.css`, and `primevuePreset.js` with fresh values
4. Font files are re-downloaded only if font families changed

## 📁 Project Structure

```
/app
├── components/
│   ├── ui/              # UI components (buttons, typography, inputs, wrappers)
│   ├── partials/        # Reusable blocks (ContactForm, cards, accordions)
│   ├── sections/        # Page section components (hero, sliders, etc.)
│   ├── Header.vue       # Global header
│   ├── Footer.vue       # Global footer
│   ├── Error404.vue     # 404 page content
│   └── SiteSearch*.vue  # Cmd+K search popup and results
├── composables/
│   ├── useContentData.js      # Content facade (all content reads)
│   ├── providers/             # contentProvider.js + strapiProvider.js
│   ├── useSectionRegistry.ts  # Section component mapping
│   ├── useApiAsyncData.js     # Strapi form submission (submitContactForm)
│   ├── useMeilisearch.js / useSearchPopup.js / useRecaptcha.js
│   └── useSchemaOrg.js        # Structured data helpers
├── layouts/
│   └── default.vue      # Default layout wrapper
├── pages/               # index.vue, [slug].vue, news/[slug].vue, thank-you.vue, 404.vue, dev/
├── plugins/             # Nuxt plugins (PrimeVue, Swiper, reCAPTCHA)
├── utils/               # Utility functions (SEO, sanitization, normalizers)
└── error.vue            # Global error page

/design-tokens               # Figma token imports (see Design Token Import)
├── config.json          # Palette-to-PrimeVue mapping
├── *.tokens.json        # Figma-exported color/semantic tokens
└── Typography/          # Desktop + mobile typography tokens

/scripts                 # Setup wizard, token import, Strapi fixtures/mock, check:boilerplate, dev:who

/content                 # Nuxt Content JSON files
├── pages/               # Page content with sections
├── news/                # Blog articles
├── *-menu/              # One folder per navigation menu
└── site-constants/      # Site-wide constants

/shared
├── schemas/             # Zod schemas (sections.ts, llmsConfig.ts)
└── utils/               # contentSlug.ts, hiddenRoutes.ts, llmsTxt.ts

/server
├── middleware/
│   └── basicAuth.ts     # Preview environment protection
└── routes/              # llms.txt.get.ts, _cms/ (Strapi read proxy)

/tests                   # Vitest (normalizers, llms.txt)

/primevue                # PrimeVue theme customization
/public                  # Static assets
```

## 🔧 Environment Configuration

### Site Configuration
```bash
NUXT_PUBLIC_SITE_URL=https://yourdomain.com
NUXT_PUBLIC_SITE_NAME=Your Site Name
NUXT_PUBLIC_SITE_MODE=production  # preview | preview-local | production
```

### Deployment Modes

**`production`** - Static Site Generation (SSG)
- Pre-renders all pages at build time
- Deployed to Vercel as static files (`vercel-static`)
- No server required

**`preview`** - Server-Side Rendering (SSR) with Basic Auth
- Server-rendered on Vercel Functions
- Protected with basic authentication
- Uses native SQLite for Nuxt Content

**`preview-local`** - Local SSR Development
- Same as preview but without basic auth
- For local testing of SSR features

### API Configuration (Strapi Phase)
```bash
NUXT_PUBLIC_API_DOMAIN=https://your-strapi-domain.com
NUXT_API_READ_TOKEN=          # Strapi read-only token, required in strapi mode (private)
NUXT_PUBLIC_API_FORM_TOKEN=   # Strapi create-only token for contact-submissions
```

### Third-Party Services
```bash
NUXT_PUBLIC_RECAPTCHA_SITE_KEY=your_recaptcha_site_key
NUXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key
GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
GOOGLE_TAG_MANAGER_ID=GTM-XXXXXXX
```

### Preview Protection (when `NUXT_PUBLIC_SITE_MODE=preview`)
```bash
NUXT_BASIC_AUTH_USER=admin
NUXT_BASIC_AUTH_PASS=your_secure_password
```

## 📄 Content Management

### Current: Nuxt Content v3

**Creating a new page:**

1. Create JSON file in `/content/pages/about.json`:
```json
{
  "title": "About Us",
  "path": "about",
  "description": "Learn more about our company",
  "seo_settings": {
    "metaTitle": "About Us - Your Site",
    "metaDescription": "Discover our story and mission"
  },
  "sections": [
    {
      "type": "hero-banner",
      "title": "About Our Company",
      "description": "We build amazing things"
    }
  ]
}
```

2. No page component per page. `/app/pages/[slug].vue` renders it: it calls `getPage(slug)` from `useContentData.js` and loops the sections through `getSectionComponent()`; `index.vue` renders `/`. `path` is a bare slug (`"about"`), never `"/about"`.

**Content validation** is handled by Zod schemas in `content.config.ts`.

### Strapi API

The same facade works in strapi mode (`NUXT_PUBLIC_CONTENT_SOURCE=strapi`):

```javascript
import {getPage, getNewsList, getNewsArticle, getMenu, getSiteConstants} from '~/composables/useContentData.js';

const {data: page} = await getPage('about');
const {data: articles} = await getNewsList();
const {data: article} = await getNewsArticle('product-launch');
const {data: menu} = await getMenu('header-main-menu');
const {data: constants} = await getSiteConstants();
```

`providers/strapiProvider.js` uses selective `populate` (`SECTION_POPULATE`) with `qs`, sends `NUXT_API_READ_TOKEN` on the server, and goes through the `/_cms` proxy in the browser. See the `strapi-api` skill.

## 🏗️ Section-Based Architecture

Pages are composed of reusable section components. Each section type maps to a Vue component.

**Section flow:**
1. Page JSON defines `sections` array with `type` field
2. Page component uses `getSectionComponent(type)` to resolve component
3. Component registry maps types to imports
4. Section component receives `section` prop with data

**Adding a new section:**

1. Create component `/app/components/sections/SectionTestimonials.vue`:
```vue
<template>
  <section class="testimonials">
    <h2>{{ section.title }}</h2>
    <div v-for="testimonial in section.items" :key="testimonial.id">
      <!-- Testimonial content -->
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps({
  section: Object
});
</script>
```

2. Register in `/app/composables/useSectionRegistry.ts`:
```typescript
const sectionRegistry: Record<string, Component> = {
  // ... existing sections
  'testimonials': defineAsyncComponent(() => import('~/components/sections/SectionTestimonials.vue')),
};
```

3. Add its strict Zod schema in `shared/schemas/sections.ts` (unknown keys fail the build)

4. Add its populate entry to `SECTION_POPULATE` in `app/composables/providers/strapiProvider.js`

5. Add to page JSON:
```json
{
  "sections": [
    {
      "type": "testimonials",
      "title": "What Our Clients Say",
      "items": [...]
    }
  ]
}
```

## 🎨 Styling & Theming

### Tailwind CSS v4
- Configured via Vite plugin
- Integrated with PrimeVue via `tailwindcss-primeui`
- Dark mode: `.app-dark` class selector

### PrimeVue Theme
- Custom preset: `/primevue/primevuePreset.js` (based on Aura)
- Components are not auto-imported: import them explicitly (`import {Button} from 'primevue';`)
- Theme variables accessible in CSS

### Swiper
- Web components approach (`<swiper-container>`, `<swiper-slide>`)
- Configured as client-side plugin
- Custom elements registered in `nuxt.config.ts`

## 🔍 SEO & Analytics

### Structured Data
```javascript
// Add Schema.org metadata
useSchemaOrg([
  defineOrganization({
    name: 'Your Company',
    logo: '/logo.png',
    sameAs: ['https://twitter.com/...', 'https://facebook.com/...']
  }),
  defineWebPage({
    name: page.title,
    description: page.description
  })
]);
```

### Meta Tags
```javascript
// Auto-generated from page data
useSeoMeta(composeSeoMeta(page.value));
```

### Sitemap
Automatically generated at `/sitemap.xml` (disabled in preview mode).

**Important**: Set `NUXT_PUBLIC_SITE_URL` environment variable or sitemap will be empty.

## 🔒 Security Headers (CSP)

Content Security Policy and other security headers are configured in `vercel.json`. **When adding any new external service** (analytics, video embeds, fonts, APIs), you must add its domain to the relevant CSP directive — otherwise it will be silently blocked in production.

See `vercel.json` for current allowlists. CSP violations only appear in the browser console, not during local development.

## 🌐 i18n (Multi-language)

The `@nuxtjs/i18n` module is installed but currently disabled (commented out in `nuxt.config.ts`). The infrastructure for multi-language support is ready — uncomment the module and locale configuration when needed.

## 🚨 Troubleshooting

### Empty sitemap.xml
**Cause**: Missing `NUXT_PUBLIC_SITE_URL` environment variable
**Fix**: Set in `.env` or pass during build:
```bash
NUXT_PUBLIC_SITE_URL=https://yourdomain.com npm run generate
```

### Swiper not rendering
**Cause**: Web components not registered
**Fix**: Ensure `/app/plugins/swiper.client.ts` exists and `nuxt.config.ts` includes:
```typescript
vue: {
  compilerOptions: {
    isCustomElement: (tag) => tag.startsWith('swiper-'),
  },
}
```

### Content sections empty
**Cause**: Missing schema definition in `content.config.ts`
**Fix**: Ensure `sections` field is defined in collection schema

### Build fails on Vercel
**Cause**: Missing environment variables
**Fix**: Configure all required env vars in Vercel dashboard

## 💬 Claude Code: Example Prompts

Quick reference prompts for working with Claude Code in this project, ordered by typical development workflow. Each category includes a scenario to help you find the right prompt.

### 1. Environment & Deployment
*You're setting up the project for the first time or configuring build modes and third-party services.*
- *"Configure this project for Vercel preview deployment with basic auth."*
- *"Switch the build mode from preview to production SSG."*
- *"Set up Google Analytics and Tag Manager for production only."*

### 2. Design System Extraction
*You're starting a new project from Figma designs and need to extract colors, typography, and spacing before building components.*
- *"Explore this Figma file and identify the design system pages."*
- *"Extract all color variables from the design system."*
- *"Get the typography scale from the design system."*
- *"Show me all spacing tokens defined in Figma."*

### 3. Design Token Import
*You've exported design token JSON files from Figma and need to configure the project.*
- *"Import the Figma design tokens from design-tokens/ into the project."*
- *"Run the token import script and verify the output."*
- *"Update the design token config to map the Blue palette as PrimeVue primary."*
- *"The designer re-exported tokens — re-run the import and check what changed."*

### 4. Pages & Content
*You need to add a new page, update existing content, or create a news article.*
- *"Create a new page called 'About Us' with a hero banner and text content section."*
- *"Add a new news article about product launch to the content directory."*
- *"Update the home page to add a new testimonials section after the hero."*
- *"Show me all pages and their routes defined in the content directory."*

### 5. Section Components
*You need a new reusable section type that doesn't exist yet, or want to see what's available.*
- *"Create a new section component called 'team-grid' that displays team members in a responsive grid."*
- *"Convert this Figma component to a Vue component: [URL]"*
- *"Create a section component from this Figma design."*
- *"Adapt this Figma component to use PrimeVue."*
- *"List all registered section types and their components."*
- *"Add a new 'pricing-table' section type — create the component, register it, and add sample content JSON."*

### 6. Content Collections & Schemas
*You're adding a new content type (e.g., services, team members) that needs its own collection and validation schema.*
- *"Add a new 'services' content collection with title, description, icon, and path fields."*
- *"Update the news collection schema to include a 'category' and 'publishedAt' field."*
- *"Create a new 'team-members' data collection for staff profiles."*

### 7. Menu & Navigation
*You need to add or update links in the header, footer, or legal compliance menus.*
- *"Add a new 'Services' link to the header main menu with dropdown items."*
- *"Update the footer menu to include social media links."*
- *"Add a new legal compliance menu item for 'Cookie Policy'."*

### 8. SEO & Structured Data
*You need to set up meta tags, structured data, or configure the sitemap for a page.*
- *"Set up SEO meta tags for the about page."*
- *"Add LocalBusiness Schema.org structured data using our site constants."*
- *"Add the about page to the sitemap and exclude /campaign/* from it."*

### 9. Prerender Routes
*You've added new content or collections and need to ensure all pages are statically generated at build time.*
- *"Generate prerender routes for all content collections in this project."*
- *"Add prerender routes for a new `services` collection at `/services/[slug]`."*
- *"Update the prerender hook to fetch routes from Strapi instead of local JSON."*
- *"I added new pages to `/content/pages/` — update the prerender config."*
- *"Add Strapi pagination handling to the prerender hook for the news collection."*

### 10. Component Documentation
*You've built new components or updated existing ones and need to keep the README catalogue current.*
- *"Document the new SectionTestimonials component in README.md."*
- *"Add all undocumented section components to the README with JSON examples."*
- *"Update the README documentation for SectionHeroSlideshow — I added video support."*
- *"List all section components that are missing from the README documentation."*

### 11. Error Handling
*You need to customize error pages or add error handling to a page.*
- *"Customize the 404 error page with a search bar and suggested links."*
- *"Add error handling to the news detail page for missing articles."*

### 12. Security Headers (CSP)
*You're adding a new external service and need to update the Content Security Policy.*
- *"I'm adding Vimeo video embeds — update the CSP headers in vercel.json."*
- *"Add a new Strapi domain to the CSP allowlists."*
- *"Review the current CSP headers and check if they allow Google Fonts."*

### 13. Forms & reCAPTCHA
*You need to add a form with validation and spam protection.*
- *"Add reCAPTCHA to the contact form using the existing composable."*
- *"Create a new enquiry form with reCAPTCHA and validation."*

### 14. Strapi Migration
*You're moving content from local JSON files to Strapi and need API integration.*
- *"Create the Strapi API composable for fetching pages."*
- *"Migrate the news collection from Nuxt Content JSON to Strapi API."*
- *"Add error handling and loading states for Strapi API calls."*

### 15. Strapi API Performance
*You're adding a new Strapi content type or noticing slow API responses.*
- *"Add a new composable function to fetch services from Strapi with selective populate."*
- *"The events page is slow — optimize the Strapi query to fetch only the fields we need."*
- *"Add server-side caching for the Strapi menus API in preview mode."*
- *"Review useApiAsyncData.js and check for any queries using populate=*."*

### 16. Component Mapping
*You want to link Figma components to your codebase so future design updates reference the right code.*
- *"Create a Code Connect mapping for this component."*
- *"Check if this Figma component has any existing code mappings."*

## 📚 Additional Resources

- [Nuxt 4 Documentation](https://nuxt.com/docs)
- [PrimeVue 4 Docs](https://primevue.org)
- [Tailwind CSS v4](https://tailwindcss.com)
- [Nuxt Content v3](https://content.nuxt.com)
- [Strapi Documentation](https://docs.strapi.io)
- [CLAUDE.md](./CLAUDE.md) - Claude Code project instructions and architecture reference

## 🤝 Contributing

This boilerplate follows a design-first workflow. When contributing:

1. Start with design system extraction (if working from Figma)
2. Reuse existing components and sections when possible
3. Follow the project's component patterns
4. Maintain SSR compatibility
5. Update schemas when modifying content structure

## 📝 License

[Your License Here]
