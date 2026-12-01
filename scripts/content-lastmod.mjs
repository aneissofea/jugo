/**
 * When each content file last changed, for the sitemap's <lastmod> on pages
 * served from /content (Strapi entries get theirs from updatedAt instead).
 *
 * A page's date is its own JSON file's last commit. Edits that show on a page
 * without touching that file (menus, site constants, Strapi collections,
 * components) do not count, or one menu edit would date every page.
 *
 * Where the dates come from, first that works:
 * 1. Local git history, when the clone is complete (local builds).
 * 2. GitHub's commits API, on Vercel, whose clone is shallow: it needs
 *    GITHUB_CONTENT_TOKEN (read-only Contents on this repo) and Vercel's
 *    VERCEL_GIT_* system variables. VERCEL_DEEP_CLONE would avoid the API,
 *    but it made Vercel fail to clone the repo (13 Oct 2026).
 * 3. Nothing: the pages go without a date. This never fails a build.
 */
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';

const run = promisify(execFile);

async function isFullClone() {
  try {
    const {stdout} = await run('git', ['rev-parse', '--is-shallow-repository']);
    return stdout.trim() === 'false';
  } catch {
    return false;
  }
}

async function gitDate(file) {
  const {stdout} = await run('git', ['log', '-1', '--format=%cI', '--', file]);
  return stdout.trim() || undefined;
}

function githubDate(file, {owner, repo, sha, token}) {
  const url = `https://api.github.com/repos/${owner}/${repo}/commits?path=${encodeURIComponent(file)}&sha=${sha}&per_page=1`;
  return fetch(url, {
    headers: {Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json'},
    signal: AbortSignal.timeout(10_000),
  }).then(async (res) => {
    if (!res.ok) throw new Error(`GitHub ${res.status} for ${file}`);
    const [commit] = await res.json();
    return commit?.commit?.committer?.date;
  });
}

/**
 * @param {{file: string, loc: string}[]} entries content files (repo-relative) and the URL each one renders
 * @returns {Promise<{loc: string, lastmod: string}[]>} the entries a date was found for
 */
export async function contentLastmod(entries) {
  let dateOf;
  if (await isFullClone()) {
    dateOf = gitDate;
  } else {
    const {GITHUB_CONTENT_TOKEN: token, VERCEL_GIT_REPO_OWNER: owner, VERCEL_GIT_REPO_SLUG: repo, VERCEL_GIT_COMMIT_SHA: sha} = process.env;
    if (!token || !owner || !repo || !sha) {
      console.warn('[content-lastmod] shallow clone and no GITHUB_CONTENT_TOKEN: content pages go without <lastmod>');
      return [];
    }
    dateOf = (file) => githubDate(file, {owner, repo, sha, token});
  }

  const dated = await Promise.all(entries.map(async ({file, loc}) => {
    try {
      const lastmod = await dateOf(file);
      return lastmod ? {loc, lastmod} : null;
    } catch (error) {
      console.warn(`[content-lastmod] ${error.message}`);
      return null;
    }
  }));
  return dated.filter(Boolean);
}
