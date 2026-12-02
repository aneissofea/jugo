<template>
  <div class="relative" :style="{color: ink}">
    <svg class="block h-2.5 w-full" aria-hidden="true">
      <pattern :id="`${id}-t`" width="16" height="10" patternUnits="userSpaceOnUse">
        <polygon points="0,10 8,1 16,10" :fill="paper"/>
      </pattern>
      <rect width="100%" height="10" :fill="`url(#${id}-t)`"/>
    </svg>
    <div :class="pad" :style="{backgroundColor: paper}">
      <slot/>
    </div>
    <svg class="block h-2.5 w-full -scale-y-100" aria-hidden="true">
      <rect width="100%" height="10" :fill="`url(#${id}-t)`"/>
    </svg>
  </div>
</template>

<script setup>
import {COLORS} from '~/utils/brand.js';

/**
 * The Receipt: the cup sticker's zig-zag torn edge. Use dotted rules
 * (border-dotted) and lowercase lists inside, like the real thing.
 */
const props = defineProps({
  tone: {type: String, default: 'cream'},
  // Inner padding classes; artboards pass container-unit padding (art-p-s).
  pad: {type: String, default: 'px-6 py-5 sm:px-8'},
});

const id = `rc-${useId()}`;
const paper = computed(() => COLORS[props.tone]);
const ink = computed(() => (['forest', 'bark', 'sage'].includes(props.tone) ? COLORS.cream : COLORS.forest));
</script>
