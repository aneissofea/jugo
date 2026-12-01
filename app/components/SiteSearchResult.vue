<template>
  <div>
    <div class="text-sm text-muted-color my-4 px-2">
      {{ results.length }} results found
    </div>

    <div class="my-4 px-2">
      <ul class="list-decimal text-sm">
        <li v-for="result in results" :key="result.url">
          <a :href="result.url" class="block rounded-md p-2 hover:bg-primary-50">
            {{ result.title }}
            <span v-if="result.type" class="text-xs text-muted-color uppercase ml-2">{{ result.type }}</span>
          </a>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import {useMeilisearch} from '~/composables/useMeilisearch.js';

const props = defineProps({
  search: {
    type: String,
    default: '',
  },
});

const {search: runSearch} = useMeilisearch();

const results = ref([]);

// No `type` filter — the boilerplate's Strapi content types are just samples,
// so this searches across whatever content types are indexed.
watch(() => props.search, async (query) => {
  results.value = await runSearch(query);
}, {immediate: true});
</script>
