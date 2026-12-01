<template>
  <span class="brand-mark" role="img" aria-label="Jùgo U icon"/>
</template>

<script setup>
/**
 * The standalone U icon: the cup with juice and two drops. For avatars,
 * cup lids, favicons, stamps. Takes the text colour; size it by height.
 * Master: public/brand/jugo-u-icon.svg (from Figma).
 */
</script>

<style scoped>
.brand-mark {
  display: inline-block;
  aspect-ratio: 217.952 / 250.582;
  background-color: currentColor;
  mask: url('/brand/jugo-u-icon.svg') center / contain no-repeat;
  -webkit-mask: url('/brand/jugo-u-icon.svg') center / contain no-repeat;
}
</style>
