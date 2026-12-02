<template>
  <!-- P01 · Product hero: cream, photo in the U-frame, name + recipe, price sticker -->
  <div v-if="variant === 1" class="artboard aspect-4/5 bg-cream text-forest">
    <div class="art-p flex h-full flex-col justify-between">
      <div class="flex items-center justify-between">
        <BrandLogo class="art-logo-s"/>
        <span class="art-label">No. {{ t.number }}</span>
      </div>
      <div class="relative mx-auto h-1/2 w-1/2 overflow-hidden rounded-b-full">
        <img :src="photo" alt="" class="h-full w-full object-cover object-[50%_60%]" loading="lazy">
      </div>
      <div class="flex items-end justify-between art-gap">
        <div class="flex flex-col art-gap-s">
          <span class="art-h1">{{ t.headline }}</span>
          <span class="art-body">{{ t.sub }}</span>
        </div>
        <BrandSticker class="art-h4" tone="pulp" ring="cream">{{ t.price }}</BrandSticker>
      </div>
    </div>
    <BrandGrain :opacity="0.15"/>
  </div>

  <!-- P02 · Statement: green, one big line, full stop becomes a drop -->
  <div v-else-if="variant === 2" class="artboard aspect-4/5 bg-forest text-cream">
    <div class="art-p flex h-full flex-col justify-between">
      <span class="art-label">{{ t.label }}</span>
      <div class="flex flex-col art-gap">
        <span class="art-h1 text-[15cqw]">{{ t.headline }}</span>
        <BrandDrops class="art-drops"/>
      </div>
      <div class="art-rule flex items-center justify-between pt-[3cqw]">
        <span class="art-label">Jom sip</span>
        <BrandLogo class="art-logo-s"/>
      </div>
    </div>
    <BrandGrain :opacity="0.3"/>
  </div>

  <!-- P03 · Photo dump cover: full-bleed photo, receipt tab with the dump number -->
  <div v-else-if="variant === 3" class="artboard aspect-4/5 bg-forest">
    <img :src="photo" alt="" class="absolute inset-0 h-full w-full object-cover" loading="lazy">
    <div class="absolute left-[7cqw] top-[7cqw] w-2/5">
      <BrandReceipt tone="cream" pad="art-p-s">
        <div class="flex flex-col art-gap-s">
          <BrandLogo class="art-logo-s"/>
          <span class="art-small art-rule-dot pt-[2cqw]">{{ t.label }}</span>
          <span class="art-h3">{{ t.headline }}</span>
        </div>
      </BrandReceipt>
    </div>
    <span class="absolute bottom-[6cqw] right-[7cqw] art-label text-cream">swipe →</span>
  </div>

  <!-- P04 · Lineup: cream receipt menu over a Pulp Slice band -->
  <div v-else-if="variant === 4" class="artboard aspect-4/5 bg-cream text-forest">
    <div class="absolute inset-x-0 top-0 h-1/4">
      <BrandPattern variant="slice" :fg="COLORS.forest" :bg="COLORS.forest" :accent="COLORS.pulp" :seed="5" :width="400" :height="100" :density="1.4"/>
    </div>
    <div class="art-p relative flex h-full flex-col justify-end art-gap">
      <span class="art-h1">{{ t.headline }}</span>
      <ul class="m-0 flex list-none flex-col art-gap-s p-0">
        <li v-for="(drink, i) in DRINKS" :key="drink.name" class="art-rule-dot flex items-baseline justify-between pt-[2cqw]">
          <span class="flex items-baseline art-gap-s"><span class="art-label">0{{ i + 1 }}</span><span class="art-h4">{{ drink.name }}</span></span>
          <span class="art-small">{{ drink.recipe }}</span>
        </li>
      </ul>
      <span class="art-label">{{ t.label }}</span>
    </div>
    <BrandGrain :opacity="0.15"/>
  </div>

  <!-- P05 · Merch / crew drop: Zest Zebra, cream plate -->
  <div v-else class="artboard aspect-4/5 bg-forest text-forest">
    <div class="absolute inset-0">
      <BrandPattern variant="zebra" :fg="COLORS.forest" :bg="COLORS.cream" :seed="8" :width="400" :height="500" :density="0.8"/>
    </div>
    <BrandGrain :opacity="0.25"/>
    <div class="art-p relative flex h-full flex-col justify-end">
      <div class="art-r art-p-s flex flex-col art-gap-s bg-cream">
        <span class="art-label">{{ t.label }}</span>
        <span class="art-h1">{{ t.headline }}</span>
        <span class="art-body">{{ t.sub }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import {COLORS} from '~/utils/brand.js';
import {DRINKS} from '~/utils/social.js';

/**
 * Instagram feed post templates, 4:5 (1080 × 1350). Pick by number:
 * 1 Product hero · 2 Statement · 3 Photo dump cover · 4 Lineup · 5 Crew drop.
 * Pass `copy` to change the words; anything left out keeps its placeholder.
 */
const props = defineProps({
  variant: {type: Number, default: 1},
  copy: {type: Object, default: () => ({})},
  photo: {type: String, default: '/media/products/web/kulture-club.jpg'},
});

const DEFAULTS = {
  1: {number: '03', headline: 'Kulture Club.', sub: 'Orange · yakult', price: 'RM[—]'},
  2: {label: 'No. 01 · Pulp Fiction', headline: 'Thirsty? Come get Jùgo'},
  3: {label: 'dump no. [01]', headline: 'Saturday stuff.'},
  4: {headline: 'The lineup.', label: '@jugo.my · [where to find us]'},
  5: {label: 'Crew gear · drop 01', headline: 'Wear the zest.', sub: 'Tees and caps. [Date], at the stall.'},
};

const t = computed(() => ({...DEFAULTS[props.variant], ...props.copy}));
</script>
