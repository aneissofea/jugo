<template>
  <section :id="id" class="relative overflow-hidden py-20 lg:py-28" :class="tones[tone]">
    <div class="container relative">
      <header class="mb-12 flex flex-col gap-5 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
        <div class="flex flex-col gap-4">
          <p class="text-label">{{ number }} · {{ eyebrow }}</p>
          <h2 class="text-heading-1 uppercase">{{ title }}</h2>
        </div>
        <p v-if="intro" class="text-large lg:w-2/5">{{ intro }}</p>
      </header>
      <slot/>
    </div>
  </section>
</template>

<script setup>
defineProps({
  id: {type: String, required: true},
  number: {type: String, required: true},
  eyebrow: {type: String, required: true},
  title: {type: String, required: true},
  intro: {type: String, default: ''},
  tone: {type: String, default: 'cream'},
});

const tones = {
  cream: 'bg-cream text-forest',
  forest: 'bg-forest text-cream',
  sand: 'bg-sand text-forest',
  bark: 'bg-bark text-cream',
};
</script>
