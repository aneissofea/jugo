<template>
  <!-- S01 · Open today: green, U icon, where + until when, arrow -->
  <div v-if="variant === 1" class="artboard aspect-9/16 bg-forest text-cream">
    <div class="art-p flex h-full flex-col justify-between">
      <div class="flex items-center justify-between">
        <BrandLogo class="art-logo-s"/>
        <span class="art-label">{{ t.label }}</span>
      </div>
      <div class="flex flex-col art-gap">
        <BrandMark class="h-[24cqw] self-start"/>
        <span class="art-display">{{ t.headline }}</span>
        <span class="art-h3">{{ t.sub }}</span>
      </div>
      <div class="art-r flex items-center justify-center border-[0.5cqw] border-dashed border-cream/50 py-[6cqw] art-label">[ location sticker ]</div>
      <div class="art-rule flex items-center justify-between pt-[3cqw]">
        <span class="art-h4">Come this way</span>
        <span class="art-h2">→</span>
      </div>
    </div>
    <BrandGrain :opacity="0.3"/>
  </div>

  <!-- S02 · Pick one: cream, four drinks, room for a poll / quiz sticker -->
  <div v-else-if="variant === 2" class="artboard aspect-9/16 bg-cream text-forest">
    <div class="art-p flex h-full flex-col justify-between">
      <BrandLogo class="art-logo-s"/>
      <span class="art-h1">{{ t.headline }}</span>
      <div class="grid grid-cols-2 art-gap-s">
        <div v-for="(drink, i) in DRINKS" :key="drink.name"
             class="art-r-s art-p-s flex aspect-square flex-col justify-between"
             :class="i % 3 === 0 ? 'bg-forest text-cream' : 'bg-sand'">
          <span class="art-label">0{{ i + 1 }}</span>
          <span class="art-h4">{{ drink.name }}</span>
          <span class="art-small">{{ drink.recipe }}</span>
        </div>
      </div>
      <div class="art-r flex items-center justify-center border-[0.5cqw] border-dashed border-forest/40 py-[8cqw] art-label">[ poll or quiz sticker ]</div>
    </div>
    <BrandGrain :opacity="0.15"/>
  </div>

  <!-- S03 · Countdown: Pour Stripes, green plate, room for countdown sticker -->
  <div v-else-if="variant === 3" class="artboard aspect-9/16 bg-cream">
    <div class="absolute inset-0">
      <BrandPattern variant="pour" :fg="COLORS.forest" :bg="COLORS.cream" :seed="8" :width="400" :height="711"/>
    </div>
    <BrandGrain :opacity="0.25"/>
    <div class="art-p relative flex h-full flex-col items-center justify-center">
      <div class="art-r art-p flex w-full flex-col items-center art-gap bg-forest text-center text-cream">
        <span class="art-label">{{ t.label }}</span>
        <span class="art-display">{{ t.headline }}</span>
        <span class="art-h4">{{ t.sub }}</span>
        <div class="art-r-s flex w-full items-center justify-center border-[0.5cqw] border-dashed border-cream/50 py-[6cqw] art-label">[ countdown sticker ]</div>
      </div>
    </div>
  </div>

  <!-- S04 · Spotted: customer photo in a cream frame, receipt tag -->
  <div v-else-if="variant === 4" class="artboard aspect-9/16 bg-cream text-forest">
    <div class="art-p flex h-full flex-col art-gap">
      <div class="flex items-end justify-between">
        <span class="art-h1">{{ t.headline }}</span>
        <BrandDrops class="art-drops mb-[2cqw]"/>
      </div>
      <div class="art-r relative flex-1 overflow-hidden">
        <img :src="photo" alt="" class="absolute inset-0 h-full w-full object-cover" loading="lazy">
      </div>
      <div class="flex items-center justify-between">
        <BrandSticker class="art-h4" tone="forest" ring="cream">{{ t.sub }}</BrandSticker>
        <BrandLogo class="art-logo-s"/>
      </div>
    </div>
  </div>

  <!-- S05 · Drink spotlight: full photo, wordmark strip, name, link sticker -->
  <div v-else class="artboard aspect-9/16 bg-forest text-cream">
    <img :src="photo" alt="" class="absolute inset-0 h-full w-full object-cover" loading="lazy">
    <div class="absolute inset-x-0 top-0 h-[16cqw] opacity-90">
      <BrandPattern variant="words" :fg="COLORS.cream" :bg="COLORS.forest" :seed="2" :width="400" :height="64" :density="1.6"/>
    </div>
    <div class="art-p absolute inset-x-0 bottom-0 flex flex-col art-gap-s">
      <div class="art-r art-p-s flex flex-col art-gap-s bg-forest">
        <span class="art-label">{{ t.label }}</span>
        <span class="art-h1">{{ t.headline }}</span>
        <span class="art-body">{{ t.sub }}</span>
      </div>
      <div class="art-r-s flex items-center justify-center border-[0.5cqw] border-dashed border-cream/70 bg-forest/40 py-[4cqw] art-label">[ link sticker ]</div>
    </div>
  </div>
</template>

<script setup>
import {COLORS} from '~/utils/brand.js';
import {DRINKS} from '~/utils/social.js';

/**
 * Instagram story templates, 9:16 (1080 × 1920). Dashed boxes mark where
 * the Instagram sticker goes once posted. Pick by number:
 * 1 Open today · 2 Pick one · 3 Countdown · 4 Spotted · 5 Drink spotlight.
 */
const props = defineProps({
  variant: {type: Number, default: 1},
  copy: {type: Object, default: () => ({})},
  photo: {type: String, default: '/media/products/web/kulture-club.jpg'},
});

const DEFAULTS = {
  1: {label: 'Today', headline: 'We’re open.', sub: '8am till sold out · [venue]'},
  2: {headline: 'Pick your one.'},
  3: {label: '[Event name]', headline: '3 days.', sub: '[Date] · [venue]'},
  4: {headline: 'Spotted.', sub: '@[their handle]'},
  5: {label: 'No. 03', headline: 'Kulture Club.', sub: 'Orange and yakult. Tastes like being 8.'},
};

const t = computed(() => ({...DEFAULTS[props.variant], ...props.copy}));
</script>
