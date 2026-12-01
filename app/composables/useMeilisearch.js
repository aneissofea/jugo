import {Meilisearch} from 'meilisearch';

/**
 * Meilisearch Search Composable
 *
 * Queries Meilisearch directly from the browser using the search-only key generated
 * by the strapi-meilisearch-sync plugin (Strapi admin -> Search Sync -> Settings).
 * Requires NUXT_PUBLIC_MEILISEARCH_HOST, NUXT_PUBLIC_MEILISEARCH_SEARCH_KEY and
 * NUXT_PUBLIC_MEILISEARCH_INDEX_PREFIX to be set — returns no results until they are.
 *
 * Indexes are named `<prefix>_<locale>` and every document has a `type` field
 * (as configured per content type in the Strapi admin) — pass `type` to scope
 * results to one content type.
 *
 * Usage:
 *   const { search } = useMeilisearch();
 *   const hits = await search('annual report', { type: 'news', limit: 10 });
 */

let client = null;

function getClient() {
  const {meilisearchHost, meilisearchSearchKey} = useRuntimeConfig().public;

  if (!meilisearchHost || !meilisearchSearchKey) {
    return null;
  }

  if (!client) {
    client = new Meilisearch({host: meilisearchHost, apiKey: meilisearchSearchKey});
  }

  return client;
}

export function useMeilisearch() {
  /**
   * @param {string} query - The search term
   * @param {{ type?: string, limit?: number, locale?: string }} [options]
   * @returns {Promise<Array>} Meilisearch hits, or [] if not configured or the query fails
   */
  async function search(query, {type, limit = 20, locale = 'en'} = {}) {
    if (!query?.trim()) return [];

    const meiliClient = getClient();
    if (!meiliClient) {
      console.warn('Meilisearch is not configured — set NUXT_PUBLIC_MEILISEARCH_HOST / NUXT_PUBLIC_MEILISEARCH_SEARCH_KEY / NUXT_PUBLIC_MEILISEARCH_INDEX_PREFIX');
      return [];
    }

    const {meilisearchIndexPrefix} = useRuntimeConfig().public;
    const indexName = `${meilisearchIndexPrefix}_${locale}`;

    try {
      const {hits} = await meiliClient.index(indexName).search(query, {
        limit,
        ...(type ? {filter: `type = ${type}`} : {}),
      });
      return hits;
    } catch (error) {
      console.warn('Meilisearch query failed:', error.message);
      return [];
    }
  }

  return {search};
}
