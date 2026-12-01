<template>
  <div>
    <ThreeGridSliders v-if="section.sliders?.length" :sliders="section.sliders" :section="section">
      <template #default="{ item }">
        <div class="flex flex-col gap-4 items-center border rounded-lg p-6">
          {{item.title}}
          <div v-if="item.description" v-html="item.description" class="rich-text"/>
        </div>
      </template>
    </ThreeGridSliders>
  </div>
</template>

<script setup>
defineProps(['section']);
</script>