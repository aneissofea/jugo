<template>
  <Paginator template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink" :pt="{
    root: 'flex items-center gap-10 bg-transparent text-white',
    page: ' p-1 aspect-square flex items-center font-medium justify-center rounded-full text-gray-400 hover:bg-gray-10 data-[p-active=true]:bg-primary! data-[p-active=true]:text-white!',
    previousPageButton: '!hover:bg-transparent !important',
    nextPageButton: '!hover:bg-transparent !important',
    nextPageButtonIcon: 'pi pi-chevron-right text-secondary-500',
    firstIcon: 'text-secondary-500',
    lastIcon: 'text-secondary-500',
    ellipsis: 'text-gray-400',
    icon: 'text-xl'
  }">
    <!-- Custom icons -->
    <template #firsticon>
      <i class="pi pi-arrow-left text-base text-gray-700" />
      <i class="pi pi-arrow-left text-base text-gray-700" />
    </template>
    <template #previcon>
      <i class="pi pi-chevron-left text-base text-gray-700" />
    </template>
    <template #nexticon>
      <i class="pi pi-chevron-right text-base text-gray-700" />
    </template>
    <template #lasticon>
      <i class="pi pi-chevron-right text-base text-gray-700" />
      <i class="pi pi-chevron-right text-base text-gray-700" />
    </template>
  </Paginator>
</template>

<script setup>
import { Paginator } from 'primevue';
</script>