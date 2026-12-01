import {describe, expect, it} from 'vitest';
import {readFileSync, readdirSync} from 'node:fs';
import {execSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {
  normalizeMediaUrl,
  normalizeMenu,
  normalizeNews,
  normalizePage,
  normalizeSection,
  normalizeSiteConstants,
} from '../app/utils/contentNormalizers.js';
import {
  pathFromSlug,
  routeFromSlug,
  slugFromPath,
} from '../shared/utils/contentSlug.ts';
import {sectionsUnion} from '../shared/schemas/sections.ts';

const contentDir = fileURLToPath(new URL('../content', import.meta.url));
const readJson = (rel) => JSON.parse(readFileSync(`${contentDir}/${rel}`, 'utf8'));

const STRAPI_BASE = 'https://cms.example.com';

describe('slug <-> path bijection', () => {
  it('maps the homepage both ways', () => {
    expect(slugFromPath('/')).toBe('home');
    expect(pathFromSlug('home')).toBe('/');
    expect(routeFromSlug('home')).toBe('/');
  });

  it('maps bare slugs both ways', () => {
    expect(slugFromPath('about')).toBe('about');
    expect(pathFromSlug('about')).toBe('about');
    expect(routeFromSlug('about')).toBe('/about');
  });

  it('round-trips every path in /content', () => {
    for (const dir of ['pages', 'news']) {
      for (const file of readdirSync(`${contentDir}/${dir}`)) {
        if (!file.endsWith('.json')) continue;
        const {path} = readJson(`${dir}/${file}`);
        expect(pathFromSlug(slugFromPath(path)), `${dir}/${file}`).toBe(path);
      }
    }
  });
});

describe('section schemas accept current content', () => {
  it('validates every section in /content/pages', () => {
    for (const file of readdirSync(`${contentDir}/pages`)) {
      if (!file.endsWith('.json')) continue;
      for (const section of readJson(`pages/${file}`).sections ?? []) {
        expect(() => sectionsUnion.parse(section), `${file} ${section.type}`)
            .not.toThrow();
      }
    }
  });
});

describe('normalizeMediaUrl', () => {
  it('prefixes host-relative URLs with the base', () => {
    expect(normalizeMediaUrl({url: '/uploads/a.jpg'}, STRAPI_BASE))
        .toEqual({url: `${STRAPI_BASE}/uploads/a.jpg`});
  });

  it('leaves absolute URLs untouched', () => {
    const media = {url: 'https://picsum.photos/1920/600'};
    expect(normalizeMediaUrl(media, STRAPI_BASE)).toEqual(media);
  });

  it('passes through unchanged without a base (content mode)', () => {
    const media = {url: '/sample/images/banner-sample.jpg'};
    expect(normalizeMediaUrl(media)).toEqual(media);
  });

  it('rejects empty {url: ""} placeholders', () => {
    expect(normalizeMediaUrl({url: ''}, STRAPI_BASE)).toBeUndefined();
    expect(normalizeMediaUrl(null)).toBeUndefined();
  });
});

describe('normalizeSection', () => {
  it('derives type from a Strapi __component', () => {
    const out = normalizeSection({__component: 'sections.hero-banner', banner: {url: '/uploads/b.jpg'}}, STRAPI_BASE);
    expect(out.type).toBe('hero-banner');
    expect(out.banner.url).toBe(`${STRAPI_BASE}/uploads/b.jpg`);
  });

  it('keeps an existing type (content mode)', () => {
    expect(normalizeSection({type: 'hero-slideshow', items: []}).type)
        .toBe('hero-slideshow');
  });

  it('normalizes media inside items[]', () => {
    const out = normalizeSection({
      __component: 'sections.hero-slideshow',
      items: [{image: {url: '/uploads/slide.jpg'}, buttons: [{label: 'Go', url: '/'}]}],
    }, STRAPI_BASE);
    expect(out.items[0].image.url).toBe(`${STRAPI_BASE}/uploads/slide.jpg`);
    expect(out.items[0].buttons).toEqual([{label: 'Go', url: '/'}]);
  });

  it('leaves plain-string icon fields untouched', () => {
    const out = normalizeSection({type: 'x', icon: '/icons/star.svg'}, STRAPI_BASE);
    expect(out.icon).toBe('/icons/star.svg');
  });
});

describe('normalizePage', () => {
  it('strips Nuxt Content internals and derives slug from path', () => {
    const raw = {
      ...readJson('pages/home.json'),
      id: 'pages/pages/home.json',
      stem: 'pages/home',
      extension: 'json',
      body: {},
      meta: {},
      navigation: true,
      seo: {},
    };
    const page = normalizePage(raw);
    expect(page.slug).toBe('home');
    expect(page.title).toBe('Home');
    for (const key of ['id', 'stem', 'extension', 'body', 'meta', 'navigation', 'seo']) {
      expect(page).not.toHaveProperty(key);
    }
    expect(page.sections[0].type).toBe('hero-slideshow');
  });

  it('keeps a Strapi slug and resolves section media', () => {
    const page = normalizePage({
      slug: 'about',
      title: 'About',
      sections: [{__component: 'sections.hero-banner', banner: {url: '/uploads/x.jpg'}}],
    }, {mediaBase: STRAPI_BASE});
    expect(page.slug).toBe('about');
    expect(page.sections[0].type).toBe('hero-banner');
    expect(page.sections[0].banner.url).toBe(`${STRAPI_BASE}/uploads/x.jpg`);
  });

  it('returns null for missing input', () => {
    expect(normalizePage(null)).toBeNull();
  });
});

describe('normalizeNews', () => {
  it('derives slug from the bare-slug path format', () => {
    const article = normalizeNews(readJson('news/news-1.json'));
    expect(article.slug).toBe('news-1');
    expect(article.title).toBe('News 1');
  });
});

describe('normalizeMenu', () => {
  it('reduces to the consumed shape', () => {
    const menu = normalizeMenu({id: 3, items: [{label: 'Home', url: '/'}], extra: true});
    expect(menu).toEqual({items: [{label: 'Home', url: '/'}]});
  });

  it('defaults items to an empty array', () => {
    expect(normalizeMenu({})).toEqual({items: []});
  });
});

describe('content-to-strapi fixtures transform', () => {
  const rootDir = fileURLToPath(new URL('..', import.meta.url));
  const fixturesDir = `${rootDir}/fixtures/strapi`;
  const snapshot = () =>
      readdirSync(fixturesDir).sort()
          .map((f) => `${f}:${readFileSync(`${fixturesDir}/${f}`, 'utf8')}`)
          .join('\n');

  it('is deterministic (migration prototype requirement)', () => {
    execSync('node scripts/content-to-strapi-fixtures.mjs', {cwd: rootDir});
    const first = snapshot();
    execSync('node scripts/content-to-strapi-fixtures.mjs', {cwd: rootDir});
    expect(snapshot()).toBe(first);
  });

  it('produces Strapi v5 dynamic-zone sections without a type field', () => {
    const pages = JSON.parse(readFileSync(`${fixturesDir}/pages.json`, 'utf8'));
    for (const page of pages.data) {
      for (const section of page.sections ?? []) {
        expect(section.__component).toMatch(/^sections\.[a-z-]+$/);
        expect(section).not.toHaveProperty('type');
      }
      expect(page).not.toHaveProperty('path');
      expect(typeof page.slug).toBe('string');
    }
  });
});

describe('normalizeSiteConstants', () => {
  it('drops empty icon placeholders but keeps iconClass fallback', () => {
    const constants = normalizeSiteConstants(readJson('site-constants/constants.json'));
    const fb = constants.social_media_links[0];
    expect(fb.icon).toBeUndefined();
    expect(fb.iconClass).toBe('pi pi-facebook');
    expect(constants.companyName).toBe('Orangesoft Sdn Bhd');
  });
});
