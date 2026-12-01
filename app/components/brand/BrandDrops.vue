<template>
  <svg :width="size" :height="size * 0.75" viewBox="0 0 40 30" fill="currentColor" aria-hidden="true" class="inline-block">
    <circle cx="13" cy="13" r="12"/>
    <circle cx="33" cy="24" r="5.5"/>
  </svg>
</template>

<script setup>
/** The Drops: always a pair, big then small (about 2 : 1). Takes text colour. */
defineProps({
  size: {type: Number, default: 40},
});
</script>
