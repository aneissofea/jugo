/**
 * Pure builder for /llms.txt (https://llmstxt.org) — turns content entries
 * plus the optional llms.config.json curation layer into the markdown body.
 * Data gathering (filesystem vs Strapi) lives in the server route
 * (server/routes/llms.txt.get.ts); everything here is side-effect free so it
 * can be unit tested.
 */
import type {LlmsConfig, LlmsLink} from '../schemas/llmsConfig';
import {HOME_SLUG, routeFromSlug, slugFromPath} from './contentSlug';
import {PRODUCTION_HIDDEN_ROUTES, isHiddenRoute} from './hiddenRoutes';

/** A page or news entry from either content source, reduced to llms fields. */
export interface LlmsContentEntry {
  title?: string;
  path?: string;
  slug?: string;
  description?: string;
  seo_settings?: {metaDescription?: string};
}

export interface LlmsBuildInput {
  siteName: string;
  siteUrl: string;
  config: LlmsConfig;
  pages: LlmsContentEntry[];
  news: LlmsContentEntry[];
  /** Whether /app/pages/[slug].vue exists — non-home pages need it to render. */
  hasSlugPage: boolean;
  /** Unpublished routes to leave out (default: shared/utils/hiddenRoutes.ts). */
  hiddenRoutes?: string[];
  warn?: (_message: string) => void;
}

interface ResolvedLink {
  title: string;
  url: string;
  description: string;
}

/** llms.txt descriptions are single-line plain text. */
const stripHtml = (html: string) =>
    html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const entryDescription = (entry: LlmsContentEntry) =>
    stripHtml(entry.seo_settings?.metaDescription || entry.description || '');

const slugOf = (entry: LlmsContentEntry) =>
    entry.slug ?? slugFromPath(entry.path ?? '');

const renderLinks = (links: ResolvedLink[]) =>
    links.map(({title, url, description}) =>
        description ? `- [${title}](${url}): ${description}` : `- [${title}](${url})`);

export function buildLlmsTxt(input: LlmsBuildInput): string {
  const {config, pages, hasSlugPage} = input;
  const warn = input.warn ?? (() => {});
  const siteUrl = input.siteUrl.replace(/\/$/, '');
  const hiddenRoutes = input.hiddenRoutes ?? PRODUCTION_HIDDEN_ROUTES;

  // Same rule as the prerender:routes hook: page slugs other than '/' only
  // become routes once a project adds /app/pages/[slug].vue. Unpublished
  // routes are left out like everywhere else.
  const routablePages = pages.filter(
      (entry) => (slugOf(entry) === HOME_SLUG || hasSlugPage)
          && !isHiddenRoute(routeFromSlug(slugOf(entry)), hiddenRoutes));
  const news = input.news.filter(
      (entry) => !isHiddenRoute(`/news/${slugOf(entry)}`, hiddenRoutes));
  const pageBySlug = new Map(routablePages.map((entry) => [slugOf(entry), entry]));
  const curatedSlugs = new Set<string>();

  const resolveLink = (link: LlmsLink): ResolvedLink | null => {
    if (link.page) {
      const entry = pageBySlug.get(link.page);
      if (!entry) {
        warn(`llms.config.json references page "${link.page}" but no such `
            + 'routable page exists in the content source — link skipped');
        return null;
      }
      curatedSlugs.add(link.page);
      return {
        title: link.title ?? entry.title ?? link.page,
        url: `${siteUrl}${routeFromSlug(link.page)}`,
        description: link.description ?? entryDescription(entry),
      };
    }
    return {
      title: link.title ?? '',
      url: link.url!.startsWith('/') ? `${siteUrl}${link.url}` : link.url!,
      description: link.description ?? '',
    };
  };

  const resolveAll = (links: LlmsLink[]) =>
      links.map(resolveLink).filter((link): link is ResolvedLink => !!link);

  const curatedSections = config.sections
      .map((section) => ({title: section.title, links: resolveAll(section.links)}))
      .filter((section) => section.links.length);

  const uncuratedPages: ResolvedLink[] = config.includeUncuratedPages
      ? routablePages
          .filter((entry) => !curatedSlugs.has(slugOf(entry)))
          .map((entry) => ({
            title: entry.title ?? slugOf(entry),
            url: `${siteUrl}${routeFromSlug(slugOf(entry))}`,
            description: entryDescription(entry),
          }))
          // Home first, then alphabetical.
          .sort((a, b) => (a.url === `${siteUrl}/` ? -1
              : b.url === `${siteUrl}/` ? 1
              : a.title.localeCompare(b.title)))
      : [];

  const newsLinks: ResolvedLink[] = config.includeNews
      ? news.map((entry) => ({
          title: entry.title ?? slugOf(entry),
          url: `${siteUrl}/news/${slugOf(entry)}`,
          description: entryDescription(entry),
        }))
      : [];

  const home = pages.find((entry) => slugOf(entry) === HOME_SLUG);
  const tagline = stripHtml(config.description
      ?? (home ? entryDescription(home) : ''));

  const optionalLinks = [
    ...resolveAll(config.optional),
    {title: 'Sitemap', url: `${siteUrl}/sitemap.xml`, description: ''},
  ];

  const section = (title: string, links: ResolvedLink[]) =>
      links.length ? ['', `## ${title}`, '', ...renderLinks(links)] : [];

  const lines = [
    `# ${input.siteName}`,
    ...(tagline ? ['', `> ${tagline}`] : []),
    ...curatedSections.flatMap(({title, links}) => section(title, links)),
    ...section('Pages', uncuratedPages),
    ...section('News', newsLinks),
    ...section('Optional', optionalLinks),
    '',
  ];

  return lines.join('\n');
}
