/**
 * Strapi form-submission composable.
 *
 * Content fetching lives in the source-agnostic facade
 * `~/composables/useContentData.js` (backed by providers/contentProvider.js
 * and providers/strapiProvider.js). Form submissions always go to Strapi
 * regardless of NUXT_PUBLIC_CONTENT_SOURCE, so they stay here.
 */

const apiDomain = () => useRuntimeConfig().public.apiDomain;
const apiFormToken = () => useRuntimeConfig().public.apiFormToken;

/**
 * Whether contact submissions are also stored in Strapi: only when the site
 * reads its content from Strapi AND a form token is configured (the token
 * exists only once the contact-submissions collection has been set up).
 * Otherwise the form sends the email notification only.
 */
export function isContactStorageEnabled() {
  const config = useRuntimeConfig().public;
  return config.contentSource === 'strapi' && !!config.apiFormToken && !!config.apiDomain;
}

/**
 * Submit a contact form entry to Strapi.
 *
 * @param {{ name: string, email: string, message: string }} payload
 */
export async function submitContactForm(payload) {
  return $fetch(`${apiDomain()}/api/contact-submissions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiFormToken()}`,
    },
    body: {data: payload},
  });
}
