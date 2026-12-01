<template>
  <span class="brand-sticker font-display" :style="style"><slot/></span>
</template>

<script setup>
import {COLORS} from '~/utils/brand.js';

/**
 * The Sticker Cut: a pill with a thick ring in the opposite colour, tilted.
 * tone = the pill's fill; ring = the ground it sits on. One per layout.
 */
const props = defineProps({
  tone: {type: String, default: 'forest'},
  ring: {type: String, default: 'cream'},
  tilt: {type: Number, default: -6},
});

const TEXT_ON = {forest: 'cream', bark: 'cream', sage: 'cream', cream: 'forest', sand: 'forest', pulp: 'forest', melon: 'forest', kraft: 'forest'};

const style = computed(() => ({
  backgroundColor: COLORS[props.tone],
  color: COLORS[TEXT_ON[props.tone] || 'cream'],
  boxShadow: `0 0 0 0.3em ${COLORS[props.ring]}`,
  transform: `rotate(${props.tilt}deg)`,
}));
</script>

<style scoped>
.brand-sticker {
  display: inline-block;
  padding: 0.55em 0.9em 0.5em;
  border-radius: 999px;
  line-height: 1;
  text-transform: uppercase;
  white-space: nowrap;
}
</style>
