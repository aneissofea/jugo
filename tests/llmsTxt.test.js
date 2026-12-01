import {describe, expect, it} from 'vitest';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildLlmsTxt} from '../shared/utils/llmsTxt';
import {defaultLlmsConfig, llmsConfigSchema} from '../shared/schemas/llmsConfig';

const PAGES = [
  {
    title: 'Home',
    path: '/',
    seo_settings: {metaDescription: 'Homepage of Acme'},
    description: 'Lorem ipsum',
  },
  {
    title: 'About',
    path: 'about',
    seo_settings: {metaDescription: 'About Acme'},
  },
];

const NEWS = [
  {title: 'News 1', path: 'news-1', seo_settings: {metaDescription: 'Sample News 1'}},
];

const BASE = {
  siteName: 'Acme',
  siteUrl: 'https://acme.test',
  pages: PAGES,
  news: NEWS,
  hasSlugPage: true,
};

describe('buildLlmsTxt', () => {
  it('leaves unpublished routes out of pages and news', () => {
    const output = buildLlmsTxt({...BASE, config: defaultLlmsConfig(), hiddenRoutes: ['/about', '/news']});
    expect(output).toContain('[Home](https://acme.test/)');
    expect(output).not.toContain('acme.test/about');
    expect(output).not.toContain('acme.test/news/');
  });

  it('renders the auto layout with no curation config', () => {
    const output = buildLlmsTxt({...BASE, config: defaultLlmsConfig()});
    expect(output).toBe([
      '# Acme',
      '',
      '> Homepage of Acme',
      '',
      '## Pages',
      '',
      '- [Home](https://acme.test/): Homepage of Acme',
      '- [About](https://acme.test/about): About Acme',
      '',
      '## News',
      '',
      '- [News 1](https://acme.test/news/news-1): Sample News 1',
      '',
      '## Optional',
      '',
      '- [Sitemap](https://acme.test/sitemap.xml)',
      '',
    ].join('\n'));
  });

  it('accepts strapi-shaped entries (slug instead of path)', () => {
    const output = buildLlmsTxt({
      ...BASE,
      config: defaultLlmsConfig(),
      pages: [{title: 'Home', slug: 'home', seo_settings: {metaDescription: 'Homepage of Acme'}}],
      news: [{title: 'News 1', slug: 'news-1', description: 'Sample News 1'}],
    });
    expect(output).toContain('- [Home](https://acme.test/): Homepage of Acme');
    expect(output).toContain('- [News 1](https://acme.test/news/news-1): Sample News 1');
  });

  it('excludes non-home pages when [slug].vue does not exist', () => {
    const output = buildLlmsTxt({
      ...BASE,
      config: defaultLlmsConfig(),
      hasSlugPage: false,
    });
    expect(output).toContain('- [Home](https://acme.test/)');
    expect(output).not.toContain('/about');
  });

  it('renders curated sections and removes curated pages from ## Pages', () => {
    const config = llmsConfigSchema.parse({
      sections: [{
        title: 'Company',
        links: [
          {page: 'about', description: 'Override description.'},
          {title: 'Careers', url: 'https://jobs.acme.test', description: 'Open roles.'},
        ],
      }],
    });
    const output = buildLlmsTxt({...BASE, config});
    expect(output).toContain('## Company');
    expect(output).toContain('- [About](https://acme.test/about): Override description.');
    expect(output).toContain('- [Careers](https://jobs.acme.test): Open roles.');
    // 'about' is curated, so ## Pages holds only the homepage.
    const pagesSection = output.split('## Pages')[1].split('##')[0];
    expect(pagesSection).not.toContain('/about');
    expect(pagesSection).toContain('- [Home](https://acme.test/)');
  });

  it('uses the config description as the tagline and strips HTML from fallbacks', () => {
    const config = llmsConfigSchema.parse({description: 'Curated overview.'});
    expect(buildLlmsTxt({...BASE, config})).toContain('> Curated overview.');

    const htmlHome = [{...PAGES[0], seo_settings: {}, description: '<p>Rich <b>text</b></p>'}];
    const fallback = buildLlmsTxt({...BASE, config: defaultLlmsConfig(), pages: htmlHome});
    expect(fallback).toContain('> Rich text');
  });

  it('prefixes the site URL onto relative manual links', () => {
    const config = llmsConfigSchema.parse({
      optional: [{title: 'Privacy', url: '/privacy-policy', description: 'Privacy policy.'}],
    });
    const output = buildLlmsTxt({...BASE, config});
    expect(output).toContain('- [Privacy](https://acme.test/privacy-policy): Privacy policy.');
  });

  it('warns and skips links to unknown page slugs', () => {
    const warnings = [];
    const config = llmsConfigSchema.parse({
      sections: [{title: 'Broken', links: [{page: 'missing'}]}],
    });
    const output = buildLlmsTxt({...BASE, config, warn: (m) => warnings.push(m)});
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('"missing"');
    // The section had only the broken link, so it is dropped entirely.
    expect(output).not.toContain('## Broken');
  });

  it('honors includeNews and includeUncuratedPages toggles', () => {
    const config = llmsConfigSchema.parse({
      sections: [{title: 'Explore', links: [{page: 'home'}]}],
      includeNews: false,
      includeUncuratedPages: false,
    });
    const output = buildLlmsTxt({...BASE, config});
    expect(output).not.toContain('## News');
    expect(output).not.toContain('## Pages');
    expect(output).toContain('## Explore');
  });

  it('rejects config links that have neither a page nor title+url', () => {
    expect(llmsConfigSchema.safeParse(
        {sections: [{title: 'Bad', links: [{description: 'orphan'}]}]},
    ).success).toBe(false);
    expect(llmsConfigSchema.safeParse({unknownKey: true}).success).toBe(false);
  });

  it('validates the shipped llms.config.json against the schema', () => {
    const shipped = JSON.parse(readFileSync(
        fileURLToPath(new URL('../llms.config.json', import.meta.url)), 'utf-8'));
    expect(llmsConfigSchema.safeParse(shipped).success).toBe(true);
  });
});
