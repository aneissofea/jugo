<template>
  <span class="brand-logo" role="img" aria-label="Jùgo"/>
</template>

<script setup>
/**
 * The Jùgo wordmark in any brand colour. It takes the text colour, so
 * colour it with a text class: <BrandLogo class="h-12 text-cream"/>.
 * Size it by height; the width follows the wordmark's ratio.
 *
 * Masked from the vector master public/brand/jugo-wordmark.svg (from Figma),
 * so it stays sharp at any size.
 */
</script>

<style scoped>
.brand-logo {
  display: inline-block;
  aspect-ratio: 108.917 / 29.2862;
  background-color: currentColor;
  mask: url('/brand/jugo-wordmark.svg') center / contain no-repeat;
  -webkit-mask: url('/brand/jugo-wordmark.svg') center / contain no-repeat;
}
</style>
