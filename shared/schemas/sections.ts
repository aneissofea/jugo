import {z} from 'zod';

/**
 * Strict schemas for page sections and their shared sub-shapes.
 *
 * These are the single source of truth for what a section may contain, and
 * they intentionally mirror the future Strapi v5 component structures:
 *   - every object is strict — unknown keys fail the build instead of
 *     silently drifting away from what Strapi can store
 *   - a section's `type` is the future Strapi component name: a section with
 *     type "hero-slideshow" becomes the component `sections.hero-slideshow`
 *   - media fields are objects ({url, alternativeText?, ...}) or absent —
 *     never plain strings and never {url: ""} placeholders
 *   - `description` fields hold rich text as an HTML string (rendered with
 *     v-html); they map to Strapi "Long text" fields, never Blocks
 *
 * The `sectionSchemas` map (keyed by kebab-case type) is designed as the
 * input for generating Strapi component schema JSON, so schemas are defined
 * once and never hand-maintained twice.
 */

/** Media object — mirrors a populated Strapi media field. */
export const mediaSchema = z.strictObject({
  url: z.string().min(1),
  alternativeText: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
});

/** Link/button — mirrors the Strapi `shared.button` component. */
export const linkSchema = z.strictObject({
  label: z.string(),
  url: z.string(),
  target: z.string().optional(),
  icon: z.string().optional(),
  /** Visual variant — selects PrimaryButton / SecondaryButton in Buttons.vue. */
  style: z.enum(['Primary', 'Secondary']).optional(),
  /** PrimeIcons class, e.g. "pi pi-arrow-right". */
  iconClass: z.string().optional(),
  iconPos: z.enum(['left', 'right']).optional(),
});

/** SEO settings component. */
export const seoSettingsSchema = z.strictObject({
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaKeywords: z.string().optional(),
  structuredData: z.string().optional(),
});

/** One slide inside a hero slideshow — repeatable component. */
export const slideItemSchema = z.strictObject({
  title: z.string().optional(),
  description: z.string().optional(),
  image: mediaSchema.optional(),
  video: mediaSchema.optional(),
  buttons: z.array(linkSchema).optional(),
});

export const heroSlideshowSchema = z.strictObject({
  type: z.literal('hero-slideshow'),
  title: z.string().optional(),
  description: z.string().optional(),
  items: z.array(slideItemSchema),
});

export const heroBannerSchema = z.strictObject({
  type: z.literal('hero-banner'),
  title: z.string().optional(),
  description: z.string().optional(),
  banner: mediaSchema,
});

/** One card inside a sliders section — repeatable component. */
export const sliderItemSchema = z.strictObject({
  title: z.string().optional(),
  description: z.string().optional(),
});

export const slidersSchema = z.strictObject({
  type: z.literal('sliders'),
  title: z.string().optional(),
  description: z.string().optional(),
  sliders: z.array(sliderItemSchema),
});

/**
 * Register every new section schema here AND in useSectionRegistry.ts.
 * The key must equal the schema's `type` literal.
 */
export const sectionSchemas = {
  'hero-slideshow': heroSlideshowSchema,
  'hero-banner': heroBannerSchema,
  'sliders': slidersSchema,
} as const;

export const sectionsUnion = z.discriminatedUnion('type', [
  heroSlideshowSchema,
  heroBannerSchema,
  slidersSchema,
]);

/**
 * Canonical `path` format for page-type collections: "/" for the homepage,
 * otherwise a bare slug with no leading slash ("about", "news-1"). This keeps
 * the slug<->path mapping in shared/utils/contentSlug.ts a true bijection.
 */
export const pagePathSchema = z.string().regex(
    /^\/$|^[a-z0-9][a-z0-9-]*$/,
    'path must be "/" or a bare kebab-case slug without a leading slash',
);
