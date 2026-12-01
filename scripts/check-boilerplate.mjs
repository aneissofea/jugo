/**
 * Check that a project still has the boilerplate's infrastructure.
 *
 * Projects add content, sections and design — not hosts, services, build
 * pipelines or settings. This fails when a project (usually an AI agent working
 * on it) has drifted from the boilerplate setup, so the drift is caught in CI
 * instead of after the site is built. See "Infrastructure is fixed" in AGENTS.md.
 *
 * A deviation the developer has approved goes in boilerplate-exceptions.json:
 *   {"exceptions": [{"check": "dependency", "item": "gsap",
 *     "reason": "...", "approvedBy": "<developer>", "date": "YYYY-MM-DD"}]}
 * Agents ask the developer first and add an entry only for the exact item the
 * developer explicitly approved (see "Infrastructure is fixed" in AGENTS.md).
 *
 * Usage: npm run check:boilerplate
 */
import {execSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';

// Baseline: what the boilerplate ships. When the boilerplate itself adds a
// dependency, script or public setting, add it here (the check fails in the
// boilerplate repo until you do).
const BASELINE = {
  dependencies: [
    '@nuxt/content', '@nuxt/image', '@nuxt/scripts', '@nuxtjs/sitemap', '@primeuix/themes',
    '@primevue/nuxt-module', '@tailwindcss/vite', '@unhead/vue', 'better-sqlite3', 'meilisearch',
    'nuxt', 'primeicons', 'primevue', 'qs', 'swiper', 'tailwindcss-primeui', 'vue', 'vue-router', 'zod',
    '@nuxt/eslint', 'eslint', 'vitest',
  ],
  scripts: {
    'build': 'nuxt build',
    'build:preview': 'nuxt build',
    'build:production': 'nuxt generate',
    'dev': 'nuxt dev',
    'dev:who': 'node scripts/dev-who.mjs',
    'generate': 'nuxt generate',
    'preview': 'nuxt preview',
    'start': 'node .output/server/index.mjs',
    'postinstall': 'nuxt prepare && ([ -f .env ] || [ -n "$CI" ] || npm run init-project)',
    'vercel-build': 'if [ "$NUXT_PUBLIC_SITE_MODE" = "production" ]; then npm run build:production; else npm run build:preview; fi',
    'import-tokens': 'node scripts/import-design-tokens.mjs',
    'init-project': 'bash scripts/init-project.sh',
    'test': 'vitest run',
    'lint': 'eslint .',
    'lint:fix': 'eslint . --fix',
    'fixtures:strapi': 'node scripts/content-to-strapi-fixtures.mjs',
    'mock:strapi': 'node scripts/mock-strapi.mjs',
    'check:boilerplate': 'node scripts/check-boilerplate.mjs',
  },
  publicSettings: [
    'NUXT_PUBLIC_API_DOMAIN', 'NUXT_PUBLIC_API_FORM_TOKEN', 'NUXT_PUBLIC_CONTENT_SOURCE',
    'NUXT_PUBLIC_GOOGLE_MAPS_API_KEY', 'NUXT_PUBLIC_MEILISEARCH_HOST', 'NUXT_PUBLIC_MEILISEARCH_INDEX_PREFIX',
    'NUXT_PUBLIC_MEILISEARCH_SEARCH_KEY', 'NUXT_PUBLIC_RECAPTCHA_SITE_KEY', 'NUXT_PUBLIC_SITE_MODE',
    'NUXT_PUBLIC_SITE_NAME', 'NUXT_PUBLIC_SITE_URL', 'NUXT_PUBLIC_WEBMASTERS_TOKEN',
  ],
  requiredFiles: [
    'AGENTS.md', 'CLAUDE.md', 'vercel.json', 'public/robots.txt', 'scripts/init-project.sh',
    'server/middleware/basicAuth.ts', 'app/layouts/default.vue', 'app/error.vue',
    'app/composables/useContentData.js', 'app/composables/useSectionRegistry.ts', 'shared/schemas/sections.ts',
    'app/components/partials/ContactForm.vue', 'app/components/RecaptchaContainer.vue',
    '.github/workflows/quality.yml', '.github/workflows/deploy-vercel-preview.yml',
    '.github/workflows/deploy-vercel-production.yml',
  ],
  // Other hosts/runtimes, Vercel double-build triggers, and agent report files
  forbiddenPaths: [
    {pattern: /^(middleware|proxy)\.ts$/, why: 'Vercel double-builds projects with routing middleware (CLAUDE.md → Basic Auth)'},
    {pattern: /^(forge|cloudflare|releases)\//, why: 'Vercel is the only host'},
    {pattern: /^(wrangler(\..+)?\.(json|jsonc|toml)|netlify\.toml|Dockerfile|docker-compose\.ya?ml)$/, why: 'Vercel is the only host'},
    {pattern: /(HANDOFF|READINESS|VALIDATION|STATUS|EVIDENCE)[^/]*\.md$/i, why: 'agent reports do not belong in the repo'},
  ],
  sharedCsp: ["'wasm-unsafe-eval'", 'https://www.google.com/recaptcha/', 'https://www.googletagmanager.com', 'https://tools.webmasters.my'],
};

const failures = [];
const fail = (check, item, message) => failures.push({check, item, message});
const warnings = [];
const sh = (cmd) => {
  try {
    return execSync(cmd, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim();
  } catch {
    return null;
  }
};

const exceptions = existsSync('boilerplate-exceptions.json')
    ? JSON.parse(readFileSync('boilerplate-exceptions.json', 'utf8')).exceptions || []
    : [];
for (const e of exceptions) {
  if (!e.check || !e.item || !e.reason || !e.approvedBy || !/^\d{4}-\d{2}-\d{2}$/.test(e.date || '')) {
    fail('exceptions', JSON.stringify(e), 'every exception needs check, item, reason, approvedBy and date (YYYY-MM-DD)');
  }
}
const excepted = (check, item) => exceptions.some(e => e.check === check && e.item === item);

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const isBoilerplate = pkg.name === 'nuxt4-boilerplate';

// 1. Required files
for (const file of BASELINE.requiredFiles) {
  if (!existsSync(file) && !excepted('path', file)) fail('path', file, 'required boilerplate file is missing');
}

// 2. Forbidden paths (tracked or new, not ignored)
const files = (sh('git ls-files --cached --others --exclude-standard') || '').split('\n').filter(Boolean);
for (const {pattern, why} of BASELINE.forbiddenPaths) {
  for (const file of files.filter(f => pattern.test(f))) {
    if (!excepted('path', file)) fail('path', file, `not allowed: ${why}`);
  }
}

// 3. Dependencies (names only; version bumps are fine)
for (const dep of Object.keys({...pkg.dependencies, ...pkg.devDependencies})) {
  if (!BASELINE.dependencies.includes(dep) && !excepted('dependency', dep)) {
    fail('dependency', dep, isBoilerplate ? 'add it to BASELINE.dependencies' : 'not in the boilerplate; needs developer approval');
  }
}

// 4. npm scripts: boilerplate ones unchanged, no extra ones
for (const [name, command] of Object.entries(pkg.scripts || {})) {
  if (excepted('script', name)) continue;
  if (!(name in BASELINE.scripts)) fail('script', name, 'not in the boilerplate; needs developer approval');
  else if (command !== BASELINE.scripts[name]) fail('script', name, `changed from the boilerplate: "${BASELINE.scripts[name]}"`);
}

// 5. No new public settings (NUXT_PUBLIC_*)
const settingSources = ['nuxt.config.ts', '.env.example'].filter(existsSync).map(f => readFileSync(f, 'utf8')).join('\n');
for (const name of new Set(settingSources.match(/NUXT_PUBLIC_[A-Z0-9_]+/g) || [])) {
  if (!BASELINE.publicSettings.includes(name) && !excepted('setting', name)) {
    fail('setting', name, 'new public setting; needs developer approval');
  }
}

// 6. nuxt.config.ts: no hardcoded Nitro preset or custom server entry; preview login defaults kept
const nuxtConfig = readFileSync('nuxt.config.ts', 'utf8');
if (/\bpreset:\s*['"`]/.test(nuxtConfig) && !excepted('config', 'preset')) {
  fail('config', 'preset', 'Nitro preset is hardcoded; Nitro must auto-detect the host (CLAUDE.md → Environment Modes)');
}
if (/\bentry:\s*fileURLToPath/.test(nuxtConfig) && !excepted('config', 'entry')) {
  fail('config', 'entry', 'custom Nitro server entry; not part of the boilerplate');
}
if (/basicAuth(User|Pass):\s*['"]['"]/.test(nuxtConfig) && !excepted('config', 'basicAuth')) {
  fail('config', 'basicAuth', 'boilerplate preview login defaults were removed from runtimeConfig');
}
const presetInScripts = files.filter(f => /^scripts\/.+\.(m?js|sh)$/.test(f) && f !== 'scripts/check-boilerplate.mjs')
    .filter(f => /NITRO_PRESET\s*[:=]/.test(readFileSync(f, 'utf8')));
for (const file of presetInScripts) {
  if (!excepted('config', file)) fail('config', file, 'sets NITRO_PRESET; Nitro must auto-detect the host');
}

// 7. vercel.json keeps the shared CSP entries
const csp = (JSON.parse(readFileSync('vercel.json', 'utf8')).headers || [])
    .flatMap(h => h.headers || []).find(h => h.key === 'Content-Security-Policy')?.value || '';
for (const host of BASELINE.sharedCsp) {
  if (!csp.includes(host) && !excepted('csp', host)) fail('csp', host, 'shared CSP entry removed from vercel.json');
}

// 8. Reminder (warning only): projects need their own webform name
const contactForm = 'app/components/partials/ContactForm.vue';
if (!isBoilerplate && existsSync(contactForm)
    && /const WEBFORM_NAME = ['"]{2};/.test(readFileSync(contactForm, 'utf8'))) {
  warnings.push(`${contactForm} has no WEBFORM_NAME yet, so the form sends nothing. `
      + 'Ask the developer for this project\'s webform name (it must exist in the notify.yunism.my webform-notification service; see "Contact form" in CLAUDE.md).');
}
for (const w of warnings) console.warn(`⚠ ${w}`);

if (failures.length) {
  console.error(`\n✖ ${failures.length} difference(s) from the boilerplate setup:\n`);
  for (const f of failures) console.error(`  [${f.check}] ${f.item}\n      ${f.message}`);
  console.error('\nRevert these, or ask the developer. Deviations the developer explicitly approved go in');
  console.error('boilerplate-exceptions.json (see "Infrastructure is fixed" in AGENTS.md).\n');
  process.exit(1);
}
console.log(`✔ Boilerplate setup intact${exceptions.length ? ` (${exceptions.length} approved exception(s))` : ''}`);
