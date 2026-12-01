<template>
  <svg class="pointer-events-none absolute inset-0 h-full w-full mix-blend-multiply" :style="{opacity}" aria-hidden="true">
    <filter :id="id">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <rect width="100%" height="100%" :filter="`url(#${id})`"/>
  </svg>
</template>

<script setup>
/**
 * Film grain over flat colour, patterns or photos so nothing looks flat or
 * "digital". Put it last inside a `relative` box. Keep opacity 0.15–0.35.
 */
defineProps({
  opacity: {type: Number, default: 0.25},
});

const id = `grain-${useId()}`;
</script>
