<template>
  <NuxtLayout>
    <!-- Show custom 404 page for 404 errors -->
    <Error404 v-if="error.statusCode === 404" :url="error.url" />

    <!-- Show detailed error page for other errors -->
    <div v-else class="error-page min-h-screen flex items-center justify-center p-4 bg-gray-900">
      <div class="max-w-2xl w-full">
        <div class="bg-gray-800 border border-red-900 rounded-lg p-6 mb-6">
          <div class="flex items-center mb-4">
            <div class="flex-shrink-0">
              <svg class="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24"
                  stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
              </svg>
            </div>
            <h1 class="ml-3 text-2xl font-bold text-red-400">
              Error {{ error.statusCode || 'Unknown' }}
            </h1>
          </div>

          <div class="space-y-3">
            <!-- Production shows a friendly generic message only. Raw error
                 internals (status message, error message, URL) are dev-only:
                 they leak implementation details, and have ended up as Google
                 search snippets when an error page got indexed. -->
            <p class="text-gray-300">
              Something went wrong while loading this page. Please refresh the
              page, or come back in a moment.
            </p>

            <template v-if="isDevelopment">
              <div>
                <h2 class="text-sm font-semibold text-red-300">Status Message:</h2>
                <p class="text-gray-300">{{
                    error.statusMessage || 'An unexpected error occurred'
                  }}</p>
              </div>

              <div v-if="error.message && error.message !== error.statusMessage">
                <h2 class="text-sm font-semibold text-red-300">Error Message:</h2>
                <p class="text-gray-300">{{ error.message }}</p>
              </div>

              <div v-if="error.url">
                <h2 class="text-sm font-semibold text-red-300">URL:</h2>
                <p class="text-gray-400 break-all">{{ error.url }}</p>
              </div>
            </template>
          </div>
        </div>

        <div v-if="isDevelopment && error.stack"
            class="bg-gray-950 border border-gray-800 rounded-lg p-4 mb-6 overflow-x-auto">
          <h2 class="text-sm font-semibold text-gray-400 mb-2">Stack Trace:</h2>
          <pre class="text-xs text-gray-500 whitespace-pre-wrap">{{ error.stack }}</pre>
        </div>

        <div v-if="isDevelopment" class="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-6">
          <h2 class="text-sm font-semibold text-gray-300 mb-2">Debug Information:</h2>
          <div class="space-y-2 text-sm text-gray-400">
            <div><span class="font-medium text-gray-300">Environment:</span> {{ isDevelopment ? 'Development' : 'Production' }}</div>
            <div><span class="font-medium text-gray-300">Client:</span> {{ $nuxt.isHydrating ? 'Yes' : 'No' }}</div>
            <div><span class="font-medium text-gray-300">Server:</span> {{ $nuxt.ssrContext ? 'Yes' : 'No' }}</div>
            <div v-if="error.data"><span class="font-medium text-gray-300">Additional Data:</span>
              <pre class="mt-1 text-xs bg-gray-900 border border-gray-700 p-2 rounded text-gray-400">{{
                  JSON.stringify(error.data, null, 2)
                }}</pre>
            </div>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row gap-3">
          <NuxtLink
              to="/"
              class="inline-flex items-center justify-center px-4 py-2 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 transition-colors"
          >
            <svg class="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
            </svg>
            Go to Homepage
          </NuxtLink>

          <button
              @click="clearError({ redirect: '/' })"
              class="inline-flex items-center justify-center px-4 py-2 border border-gray-600 text-base font-medium rounded-md text-gray-300 bg-gray-800 hover:bg-gray-700 hover:border-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 transition-colors"
          >
            <svg class="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
            Clear Error & Redirect
          </button>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup>
// import {NuxtError} from '#app';

const props = defineProps({
  error: Object
});

const isDevelopment = ref(import.meta.dev);

// Apply SEO meta tags for the error page
if (props.error) {
  useSeoMeta(composeSeoMeta({
    title: `Error ${props.error.statusCode || 'Unknown'}`,
    // Always generic — statusMessage can carry internal details, and this
    // string is exactly what shows up as a search snippet if a crawler ever
    // snapshots the error page.
    meta_description: 'An unexpected error occurred'
  }));
}

// Never let an error page be indexed. A client-side failure (e.g. a stale
// chunk 404ing after a redeploy) renders this page under HTTP 200, and Google
// honors robots meta found in the rendered DOM — without this, the error text
// gets indexed as the page's search snippet.
useHead({
  meta: [{name: 'robots', content: 'noindex'}],
});
</script>