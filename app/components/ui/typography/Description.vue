<template>
  <div class="rich-text custom-html font-normal"
       :class="white ? 'text-white' : 'text-gray-700'"
       v-html="text" />
</template>

<script setup>
defineProps({
  text: String,
  white: { type: Boolean },
});
</script>