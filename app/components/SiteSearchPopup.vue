<template>
  <Dialog
      v-model:visible="visible"
      modal
      :closable="false"
      :draggable="false"
      :resizable="false"
      :showHeader="false"
      class="search-dialog"
      :pt="{
      root: 'w-full max-w-2xl',
      mask: 'bg-black/50 backdrop-blur-sm',
      content: 'rounded-lg pt-[var(--p-overlay-modal-padding)]'
    }"
  >
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-xl font-semibold">Search</h2>
      <Button
          icon="pi pi-times"
          variant="text"
          @click="visible = false"
          aria-label="Close search"
          class="ml-auto"
      />
    </div>

    <div class="relative">
      <form class="flex gap-2" @submit.prevent="handleSearch">
        <i class="pi pi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
        <InputText
            v-model="searchQuery"
            placeholder="Search..."
            class="w-full pl-10 pr-4 py-1 text-lg"
            :pt="{
            root: 'w-full'
          }"
            @keyup.esc="visible = false"
            autofocus
        />
        <Button class="h-auto">Search</Button>
      </form>
    </div>

    <div class="mt-6 text-sm text-gray-500">
      <p v-if="!showResults" class="mb-0">Type to search</p>
      <Transition name="page">
        <SiteSearchResult v-if="showResults" :search="search"/>
      </Transition>
    </div>
  </Dialog>
</template>

<script setup>
import {Dialog, InputText} from 'primevue';

import {useSearchPopup} from '~/composables/useSearchPopup';

const {searchVisible, closeSearch: closeSearchPopup} = useSearchPopup();

const searchQuery = ref('');
const search = ref('');
const showResults = computed(() => search.value.trim().length > 0);

const visible = computed({
  get: () => searchVisible.value,
  set: (value) => {
    if (!value) {
      closeSearch();
      closeSearchPopup();
    } else {
      searchVisible.value = true;
    }
  },
});

// Meilisearch is fast enough to search-as-you-type — debounce instead of waiting for submit
let debounceTimer = null;
watch(searchQuery, (value) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    search.value = value;
  }, 300);
});

function handleSearch() {
  clearTimeout(debounceTimer);
  search.value = searchQuery.value;
}

function closeSearch() {
  clearTimeout(debounceTimer);
  search.value = '';
  searchQuery.value = '';
}

// The keyboard shortcut is now handled by the useSearchPopup composable
</script>

<style scoped>
.search-dialog :deep(.p-dialog) {
  margin: 2rem;
}
</style>