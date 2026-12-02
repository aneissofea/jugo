<template>
  <div class="artboard aspect-square rounded-full" :class="tones[tone]">
    <svg viewBox="0 0 56 56" class="absolute inset-[26%] h-[48%] w-[48%]" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" role="img" :aria-label="`${icon} icon`">
      <template v-if="icon === 'cup'">
        <path d="M12 16h32v14a16 16 0 0 1-32 0z"/><path d="M34 16l6-11"/>
      </template>
      <template v-else-if="icon === 'pin'">
        <path d="M14 10h28v16a14 14 0 0 1-28 0z"/><circle cx="28" cy="22" r="4"/><path d="M28 40v10"/>
      </template>
      <template v-else-if="icon === 'drops'">
        <circle cx="22" cy="22" r="13"/><circle cx="42" cy="42" r="6"/>
      </template>
      <template v-else>
        <circle cx="28" cy="30" r="20"/><path d="M28 10v40M10 30h36"/>
      </template>
    </svg>
  </div>
</template>

<script setup>
/**
 * Story highlight cover, 1:1 (Instagram crops it to a circle). Icons are the
 * brand set from the identity boards: built from the U and the circle,
 * single colour, 5 px round stroke at 56 px, no fills.
 */
defineProps({
  icon: {type: String, default: 'cup'},
  tone: {type: String, default: 'forest'},
});

const tones = {
  forest: 'bg-forest text-cream',
  cream: 'bg-cream text-forest',
  sand: 'bg-sand text-forest',
};
</script>
