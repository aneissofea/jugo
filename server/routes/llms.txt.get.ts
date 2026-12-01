/**
 * /llms.txt — a curated site index for LLM crawlers (https://llmstxt.org):
 * site name, a short overview, then link lists grouped into sections.
 *
 * Two layers:
 *   - auto: pages and news from the active content source (titles + SEO
 *     meta descriptions), mirroring the prerender:routes hook — the content
 *     branch reads /content from the filesystem, the strapi branch fetches
 *     the API
 *   - curation (optional): a root-level llms.config.json adds the site
 *     overview, thematic sections, external links, and description
 *     overrides — see shared/schemas/llmsConfig.ts for the format
 *
 * Rendering lives in shared/utils/llmsTxt.ts (pure, unit tested). This
 * route only gathers the inputs.
 *
 * Production only, same posture as the sitemap (preview deployments are
 * basic-auth protected, so crawlers can't reach them anyway). In production
 * the site is SSG, so this route always executes at prerender time (it is
 * registered in nitro.prerender.routes) — filesystem reads below therefore
 * run during the build, from the project root.
 */
import {existsSync} from 'node:fs';
import {readdir, readFile} from 'node:fs/promises';
import {llmsConfigSchema, defaultLlmsConfig} from '../../shared/schemas/llmsConfig';
import {buildLlmsTxt, type LlmsContentEntry} from '../../shared/utils/llmsTxt';

const readJsonDir = async (dir: string): Promise<LlmsContentEntry[]> => {
  const files = (await readdir(dir)).filter((f) => f.endsWith('.json'));
  return Promise.all(files.map(async (f) =>
      JSON.parse(await readFile(`${dir}/${f}`, 'utf-8'))));
};

const loadLlmsConfig = async () => {
  if (!existsSync('./llms.config.json')) return defaultLlmsConfig();
  const parsed = llmsConfigSchema.safeParse(
      JSON.parse(await readFile('./llms.config.json', 'utf-8')));
  if (!parsed.success) {
    // Fail the prerender loudly — a typo'd config should break the build,
    // not silently publish a wrong llms.txt.
    throw new Error(`Invalid llms.config.json: ${parsed.error.message}`);
  }
  return parsed.data;
};

export default defineEventHandler(async (event) => {
  const {apiReadToken, public: config} = useRuntimeConfig(event);
  if (config.siteMode !== 'production') {
    throw createError({statusCode: 404, statusMessage: 'Page not found'});
  }

  let pages: LlmsContentEntry[];
  let news: LlmsContentEntry[];
  if (config.contentSource === 'strapi') {
    const fetchEntries = async (path: string) => {
      const query = 'fields[0]=title&fields[1]=slug&fields[2]=description'
          + '&populate[seo_settings][fields][0]=metaDescription'
          + '&pagination[pageSize]=100';
      const {data} = await $fetch<{data?: LlmsContentEntry[]}>(
          `${config.apiDomain}/api/${path}?${query}`,
          {headers: apiReadToken ? {Authorization: `Bearer ${apiReadToken}`} : {}});
      return data ?? [];
    };
    [pages, news] = await Promise.all(
        [fetchEntries('pages'), fetchEntries('news')]);
  } else {
    [pages, news] = await Promise.all(
        [readJsonDir('./content/pages'), readJsonDir('./content/news')]);
  }

  const body = buildLlmsTxt({
    siteName: String(config.siteName || ''),
    siteUrl: String(config.siteUrl || ''),
    config: await loadLlmsConfig(),
    pages,
    news,
    hasSlugPage: existsSync('./app/pages/[slug].vue'),
    warn: (message) => console.warn(`[llms.txt] ${message}`),
  });

  setHeader(event, 'content-type', 'text/plain; charset=utf-8');
  return body;
});
