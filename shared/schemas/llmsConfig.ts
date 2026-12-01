import {z} from 'zod';

/**
 * Schema for the optional root-level `llms.config.json` — the per-project
 * curation layer for /llms.txt (see server/routes/llms.txt.get.ts).
 *
 * This file is developer-curated repo config, NOT client content: it never
 * migrates to Strapi or Nuxt Studio, so it is deliberately outside /content
 * and outside the Strapi JSON contract.
 *
 * A link is either:
 *   - a page reference: `{"page": "<slug>"}` — title, URL, and description
 *     are filled from the active content source (each overridable), or
 *   - a manual link: `{"title": "...", "url": "..."}` with an optional
 *     description — for external URLs (booking systems, sister sites) or
 *     app routes that aren't content pages. Relative URLs get the site URL
 *     prefixed.
 */

export const llmsLinkSchema = z.strictObject({
  /** Page slug in the active content source ('home' for the homepage). */
  page: z.string().min(1).optional(),
  title: z.string().min(1).optional(),
  url: z.string().min(1).optional(),
  /**
   * Plain-text, single-line. Good llms.txt descriptions say what an LLM
   * finds on the page and may add crawler hints, e.g. "offers rotate
   * frequently — fetch directly rather than relying on cached content".
   */
  description: z.string().optional(),
}).refine((link) => link.page || (link.title && link.url), {
  message: 'a link needs either "page" (a content slug) or both "title" and "url"',
});

export const llmsConfigSchema = z.strictObject({
  /**
   * The `>` blockquote under the site name: a 2–4 sentence overview of the
   * business — who it is, what it offers, where it operates, who it serves.
   * Falls back to the home page's metaDescription when omitted.
   */
  description: z.string().optional(),
  /** Thematic sections (e.g. "Locations", "Promotions", "FAQs"). */
  sections: z.array(z.strictObject({
    title: z.string().min(1),
    links: z.array(llmsLinkSchema).min(1),
  })).default([]),
  /** Low-priority links (legal pages, policies) — the "## Optional" section. */
  optional: z.array(llmsLinkSchema).default([]),
  /** Auto-append an "## News" section listing all news articles. */
  includeNews: z.boolean().default(true),
  /** Auto-append a "## Pages" section for pages no curated link references. */
  includeUncuratedPages: z.boolean().default(true),
});

export type LlmsLink = z.infer<typeof llmsLinkSchema>;
export type LlmsConfig = z.infer<typeof llmsConfigSchema>;

/** The output of parsing `{}` — used when no llms.config.json exists. */
export const defaultLlmsConfig = (): LlmsConfig => llmsConfigSchema.parse({});
