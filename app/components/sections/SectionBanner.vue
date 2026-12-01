<template>
  <div v-if="section?.banner?.url">
    <NuxtImg :src="section.banner.url" :alt="section?.banner?.alternativeText || section?.title || ''"
        sizes="100vw xs:428px sm:640px md:768px lg:1024px xl:1280px 2xl:1440px 3xl:1920px"
        :placeholder="[1920, 600, 75, 5]"
        class="w-full h-auto"
    />
  </div>
</template>

<script setup>
defineProps({
  section: Object,
});
</script>