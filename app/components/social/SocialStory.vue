<template>
  <!-- S01 · Open today: green, U icon, where + until when, arrow -->
  <div v-if="variant === 1" class="artboard aspect-9/16" :class="tone === 'day' ? 'bg-cream text-forest' : 'bg-forest text-cream'">
    <div class="art-p flex h-full flex-col justify-between">
      <div class="flex items-center justify-between">
        <BrandLogo class="art-logo-s"/>
        <span class="art-label">{{ t.label }}</span>
      </div>
      <div class="flex flex-col art-gap">
        <BrandMark class="h-[24cqw] self-start"/>
        <span class="art-h1 text-[14cqw]">{{ t.headline }}</span>
        <span class="art-h3">{{ t.sub }}</span>
      </div>
      <div class="art-r flex items-center justify-center border-[0.5cqw] border-dashed border-current/50 py-[6cqw] art-label">[ location sticker ]</div>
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
      <div class="art-r art-p-s flex w-full flex-col items-center art-gap bg-forest py-[8cqw] text-center text-cream">
        <span class="art-label">{{ t.label }}</span>
        <span class="art-h1 text-[11.5cqw]">{{ t.headline }}</span>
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

  <!-- S06 · This week: every stop in one story, the anchor of the "Where" highlight -->
  <div v-else-if="variant === 6" class="artboard aspect-9/16 bg-cream text-forest">
    <div class="absolute inset-x-0 top-0 h-[34cqw]">
      <BrandPattern variant="check" :fg="COLORS.forest" :bg="COLORS.cream" :seed="6" :width="400" :height="136" :density="1.4"/>
    </div>
    <div class="art-p relative flex h-full flex-col justify-between">
      <div class="art-r-s self-start bg-cream px-[4cqw] py-[3cqw]"><BrandLogo class="art-logo block"/></div>
      <div class="flex flex-col art-gap">
        <span class="art-label">{{ t.label }}</span>
        <span class="art-h1 text-[15cqw]">{{ t.headline }}</span>
        <ul class="m-0 flex list-none flex-col art-gap p-0">
          <li v-for="ev in events" :key="ev.key" class="art-rule flex flex-col art-gap-s pt-[3cqw]">
            <span class="flex items-baseline justify-between art-gap-s">
              <span class="art-h3">{{ ev.day }}</span>
              <span class="art-label">{{ ev.date }}</span>
            </span>
            <span class="art-h4">{{ ev.name }}</span>
            <span class="art-small">{{ ev.place }} · {{ ev.time }}</span>
          </li>
        </ul>
      </div>
      <div class="flex items-center justify-between">
        <span class="art-label">{{ t.sub }}</span>
        <BrandDrops class="art-drops"/>
      </div>
    </div>
    <BrandGrain :opacity="0.15"/>
  </div>

  <!-- S07 · Editorial: full-bleed photo, giant cream headline, no green plate -->
  <div v-else-if="variant === 7" class="artboard aspect-9/16 bg-bark text-cream">
    <img :src="photo" alt="" class="absolute inset-0 h-full w-full object-cover" :style="{objectPosition: t.focus}" loading="lazy">
    <div class="absolute inset-0 bg-linear-to-b from-bark/45 via-bark/0 to-bark/60"/>
    <BrandGrain :opacity="0.35"/>
    <div class="art-p relative flex h-full flex-col justify-between">
      <div class="flex items-center justify-between">
        <span class="art-label">{{ t.label }}</span>
        <span class="art-label">{{ t.number }}</span>
      </div>
      <span class="art-h1 whitespace-pre-line text-center text-[14cqw]">{{ t.headline }}</span>
      <div class="flex items-end justify-between art-gap">
        <div class="flex flex-col art-gap-s">
          <span class="art-h4">{{ t.sub }}</span>
          <span class="art-small">{{ t.note }}</span>
        </div>
        <BrandLogo class="art-logo shrink-0"/>
      </div>
    </div>
  </div>

  <!-- S08 · Sand U-frame: photo inside the big U, bark type, pulp sticker -->
  <div v-else-if="variant === 8" class="artboard aspect-9/16 bg-sand text-bark">
    <div class="art-p flex h-full flex-col art-gap">
      <div class="flex items-center justify-between">
        <BrandLogo class="art-logo-s"/>
        <span class="art-label">{{ t.label }}</span>
      </div>
      <div class="relative flex-1">
        <div class="absolute inset-0 overflow-hidden rounded-b-full">
          <img :src="photo" alt="" class="h-full w-full object-cover" :style="{objectPosition: t.focus}" loading="lazy">
        </div>
        <BrandSticker class="absolute right-[2cqw] top-[6cqw] art-h3" tone="pulp" ring="sand" :tilt="8">{{ t.sticker }}</BrandSticker>
      </div>
      <div class="flex flex-col art-gap-s pt-[2cqw]">
        <span class="art-h1 whitespace-pre-line text-[12cqw]">{{ t.headline }}</span>
        <span class="art-body">{{ t.sub }}</span>
      </div>
    </div>
    <BrandGrain :opacity="0.2"/>
  </div>

  <!-- S09 · Pulp block: orange ground, tilted cream polaroid, forest type -->
  <div v-else-if="variant === 9" class="artboard aspect-9/16 bg-pulp text-forest">
    <BrandGrain :opacity="0.3"/>
    <div class="art-p relative flex h-full flex-col justify-between">
      <div class="flex items-start justify-between art-gap">
        <span class="art-h1 whitespace-pre-line text-[12cqw]">{{ t.headline }}</span>
        <BrandMark class="h-[12cqw] shrink-0"/>
      </div>
      <figure class="m-0 w-[78%] -rotate-3 self-center bg-cream p-[3.5cqw] pb-[2cqw] shadow-[0_2cqw_5cqw_rgb(90_62_43/0.35)]">
        <div class="aspect-4/5 overflow-hidden">
          <img :src="photo" alt="" class="h-full w-full object-cover" :style="{objectPosition: t.focus}" loading="lazy">
        </div>
        <figcaption class="art-small pt-[2cqw] text-center">{{ t.caption }}</figcaption>
      </figure>
      <div class="flex items-center justify-between">
        <span class="art-label">{{ t.sub }}</span>
        <BrandLogo class="art-logo-s"/>
      </div>
    </div>
  </div>

  <!-- S10 · Next fruit teaser: melon ground, photo in a circle, cream check band -->
  <div v-else-if="variant === 10" class="artboard aspect-9/16 bg-melon text-forest">
    <div class="absolute inset-x-0 bottom-0 h-[30cqw]">
      <BrandPattern variant="check" :fg="COLORS.cream" :bg="COLORS.melon" :seed="5" :width="400" :height="120" :density="1.3"/>
    </div>
    <BrandGrain :opacity="0.25"/>
    <div class="art-p relative flex h-full flex-col art-gap">
      <div class="flex items-center justify-between">
        <BrandLogo class="art-logo-s"/>
        <span class="art-label">{{ t.label }}</span>
      </div>
      <div class="relative mx-auto mt-[4cqw] w-[74%]">
        <div class="aspect-square overflow-hidden rounded-full ring-[1.6cqw] ring-cream">
          <img :src="photo" alt="" class="h-full w-full object-cover" :style="{objectPosition: t.focus}" loading="lazy">
        </div>
        <BrandSticker class="absolute -bottom-[2cqw] -right-[4cqw] art-h3" tone="forest" ring="melon" :tilt="-8">{{ t.sticker }}</BrandSticker>
      </div>
      <div class="flex flex-col art-gap-s pt-[4cqw]">
        <span class="art-h1 whitespace-pre-line text-[12cqw]">{{ t.headline }}</span>
        <span class="art-h4">{{ t.sub }}</span>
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
 * 1 Open today · 2 Pick one · 3 Countdown · 4 Spotted · 5 Drink spotlight
 * · 6 This week (pass `events`).
 * Light & photo set, for when the grid is getting too green:
 * 7 Editorial · 8 Sand U-frame · 9 Pulp polaroid · 10 Next fruit teaser (melon).
 * Use `\n` in headlines to set the line breaks.
 */
const props = defineProps({
  variant: {type: Number, default: 1},
  copy: {type: Object, default: () => ({})},
  photo: {type: String, default: '/media/products/web/kulture-club.jpg'},
  // S01: 'night' (green) or 'day' (cream)
  tone: {type: String, default: 'night'},
  // S06: entries from EVENTS in app/utils/social.js
  events: {type: Array, default: () => []},
});

const DEFAULTS = {
  1: {label: 'Today', headline: 'We’re open.', sub: '8am till sold out · [venue]'},
  2: {headline: 'Pick your one.'},
  3: {label: '[Event name]', headline: '3 days.', sub: '[Date] · [venue]'},
  4: {headline: 'Spotted.', sub: '@[their handle]'},
  5: {label: 'No. 03', headline: 'Kulture Club.', sub: 'Orange and yakult. Tastes like being 8.'},
  6: {label: 'Find us', headline: 'This week.', sub: 'Saved in “Where” ↑'},
  7: {label: 'Pressed this morning', number: 'No. 01', headline: 'Pulp\nFiction.', sub: '100% orange. Nothing else.', note: '[Venue] · 8am till sold out', focus: '50% 50%'},
  8: {label: 'The menu, explained', headline: 'Straight\nfrom the\nbranch.', sub: 'We press every cup in front of you. No concentrate, no bottles from a factory.', sticker: 'RM[—]', focus: '50% 40%'},
  9: {headline: 'Fresh off\nthe press.', caption: '[today’s stop] · [date]', sub: 'Pressed in front of you', focus: '50% 50%'},
  10: {label: 'Fruit No. 02', headline: 'Something\npink is\ncoming.', sub: 'Guess the flavour. Reply ↓', sticker: 'Soon', focus: '50% 50%'},
};

const t = computed(() => ({...DEFAULTS[props.variant], ...props.copy}));
</script>
