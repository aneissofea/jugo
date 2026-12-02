<template>
  <!-- E01 · Popping up: Warp Check, cream plate, date sticker -->
  <div v-if="variant === 1" class="artboard aspect-2/3 bg-forest text-forest">
    <div class="absolute inset-0">
      <BrandPattern variant="check" :fg="COLORS.forest" :bg="COLORS.cream" :seed="11" :width="400" :height="600" :density="1.1"/>
    </div>
    <BrandGrain :opacity="0.3"/>
    <div class="art-p relative flex h-full flex-col justify-between">
      <div class="art-r-s self-start bg-cream px-[4cqw] py-[3cqw]"><BrandLogo class="art-logo block"/></div>
      <div class="relative">
        <div class="art-r art-p-s flex flex-col art-gap bg-cream">
          <span class="art-label">{{ t.label }}</span>
          <span class="art-h1">{{ t.headline }}</span>
          <div class="art-rule-dot grid grid-cols-2 art-gap-s pt-[3cqw]">
            <span class="art-h4">{{ t.venue }}</span>
            <span class="art-h4 text-right">{{ t.time }}</span>
          </div>
        </div>
        <BrandSticker class="absolute -top-[5cqw] right-[5cqw] art-h3" tone="pulp" ring="forest" :tilt="6">{{ t.date }}</BrandSticker>
      </div>
    </div>
  </div>

  <!-- E02 · Morning Club: green, giant drops, sage check band -->
  <div v-else-if="variant === 2" class="artboard aspect-2/3 bg-forest text-cream">
    <div class="absolute inset-x-0 bottom-0 h-1/3">
      <BrandPattern variant="check" :fg="COLORS.forest" :bg="COLORS.sage" :seed="4" :width="400" :height="200" :density="1.2"/>
    </div>
    <BrandGrain :opacity="0.3"/>
    <div class="art-p relative flex h-2/3 flex-col justify-between">
      <div class="flex items-center justify-between">
        <BrandLogo class="art-logo"/>
        <span class="art-label">{{ t.label }}</span>
      </div>
      <div class="flex flex-col art-gap">
        <BrandDrops class="w-[22cqw]"/>
        <span class="art-h1">{{ t.headline }}</span>
        <span class="art-body">{{ t.sub }}</span>
      </div>
      <div class="art-rule grid grid-cols-3 art-gap-s pt-[3cqw]">
        <span class="art-h4">{{ t.date }}</span>
        <span class="art-h4">{{ t.time }}</span>
        <span class="art-h4 text-right">{{ t.venue }}</span>
      </div>
    </div>
  </div>

  <!-- E03 · Menu board: cream receipt with prices, Pulp Slice header -->
  <div v-else-if="variant === 3" class="artboard aspect-2/3 bg-forest text-forest">
    <div class="absolute inset-x-0 top-0 h-1/4">
      <BrandPattern variant="slice" :fg="COLORS.cream" :bg="COLORS.forest" :accent="COLORS.pulp" :seed="3" :width="400" :height="150" :density="1.2"/>
    </div>
    <div class="art-p relative flex h-full flex-col justify-end">
      <BrandReceipt tone="cream" pad="art-p">
        <div class="flex flex-col art-gap">
          <div class="flex flex-col items-center art-gap-s text-center">
            <BrandLogo class="art-logo"/>
            <span class="art-small">/ hoo – goh /</span>
          </div>
          <ul class="m-0 flex list-none flex-col art-gap p-0">
            <li v-for="drink in DRINKS" :key="drink.name" class="art-rule-dot flex items-start justify-between art-gap pt-[3cqw]">
              <span class="flex flex-col">
                <span class="art-h3 normal-case">[ ] {{ drink.name.toLowerCase() }}</span>
                <span class="art-body pl-[7cqw]">{{ drink.recipe }}</span>
              </span>
              <span class="art-h3">{{ t.price }}</span>
            </li>
          </ul>
          <span class="art-small art-rule-dot pt-[3cqw] text-center">{{ t.sub }}</span>
        </div>
      </BrandReceipt>
    </div>
  </div>

  <!-- E04 · This way: wayfinding at markets, giant arrow -->
  <div v-else-if="variant === 4" class="artboard aspect-2/3 bg-cream text-forest">
    <div class="art-p flex h-full flex-col justify-between">
      <BrandLogo class="art-logo self-start"/>
      <div class="flex flex-col art-gap">
        <span class="art-h1">{{ t.headline }}</span>
        <span class="art-h3">{{ t.sub }}</span>
      </div>
      <svg viewBox="0 0 200 60" class="w-full" :class="t.direction === 'left' ? '-scale-x-100' : ''" fill="currentColor" aria-hidden="true">
        <path d="M0 22h150V2l50 28-50 28V38H0z"/>
      </svg>
      <div class="art-rule flex items-center justify-between pt-[3cqw]">
        <span class="art-label">{{ t.label }}</span>
        <BrandDrops class="art-drops"/>
      </div>
    </div>
    <BrandGrain :opacity="0.15"/>
  </div>

  <!-- E05 · Event packages: green, cups table, contact -->
  <div v-else class="artboard aspect-2/3 bg-forest text-cream">
    <div class="art-p flex h-full flex-col justify-between">
      <div class="flex items-center justify-between">
        <BrandLogo class="art-logo"/>
        <span class="art-label">{{ t.label }}</span>
      </div>
      <div class="flex flex-col art-gap">
        <span class="art-h1">{{ t.headline }}</span>
        <ul class="art-rule m-0 flex list-none flex-col p-0">
          <li v-for="pack in PACKAGES" :key="pack.cups" class="flex items-baseline justify-between border-b-[0.4cqw] border-cream py-[3cqw]">
            <span class="art-h3">{{ pack.cups }}</span>
            <span class="art-label flex-1 pl-[4cqw]">{{ pack.hours }}</span>
            <span class="art-h3">{{ pack.price }}</span>
          </li>
        </ul>
        <span class="art-body">{{ t.sub }}</span>
      </div>
      <div class="art-rule flex items-center justify-between pt-[3cqw]">
        <span class="art-label">{{ t.contact }}</span>
        <span class="art-label">@jugo.my</span>
      </div>
    </div>
    <BrandGrain :opacity="0.3"/>
  </div>
</template>

<script setup>
import {COLORS} from '~/utils/brand.js';
import {DRINKS} from '~/utils/social.js';

/**
 * Event poster templates, 2:3: the 60 × 90 cm A-stand (and A-series print
 * cropped slightly). Also post them to the feed as-is. Pick by number:
 * 1 Popping up · 2 Morning Club · 3 Menu board · 4 This way · 5 Event packages.
 */
const props = defineProps({
  variant: {type: Number, default: 1},
  copy: {type: Object, default: () => ({})},
});

// From the event-packages post on the design canvas; update when prices change.
const PACKAGES = [
  {cups: '100 cups', hours: '3 hrs', price: 'RM520'},
  {cups: '200 cups', hours: '4 hrs', price: 'RM950'},
  {cups: '300 cups', hours: '5 hrs', price: 'RM1,400'},
  {cups: '400 cups', hours: 'Unlimited', price: 'RM1,800'},
];

const DEFAULTS = {
  1: {label: '[Event name]', headline: 'Popping up.', venue: '[Venue]', time: '[5pm–12am]', date: '[Sat 15]'},
  2: {label: 'Every [Saturday]', headline: 'Morning Club.', sub: 'Walk, run or just show up. Juice after.', date: '[Date]', time: '[7am]', venue: '[Place]'},
  3: {price: 'RM[—]', sub: 'thanks mucho for stopping by. @jugo.my'},
  4: {headline: 'Thirsty?', sub: 'Come this way.', label: 'Fresh oranges, pressed in front of you', direction: 'right'},
  5: {label: 'Event packages', headline: 'We bring the bar.', sub: '8oz cups of Pulp Fiction. Weddings, parties, office days.', contact: 'WhatsApp [number]'},
};

const t = computed(() => ({...DEFAULTS[props.variant], ...props.copy}));
</script>
