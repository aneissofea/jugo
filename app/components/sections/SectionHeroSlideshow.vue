<template>
  <ClientOnly>
    <swiper-container
      ref="swiperRef"
      :effect="'creative'"
      :loop="true"
      :autoplay-delay="5000"
      :autoplay-disable-on-interaction="false"
      :navigation="true"
      :pagination="true"
      :creative-effect="JSON.stringify({
        prev: {
          shadow: true,
          translate: [0, 0, -400],
        },
        next: {
          shadow: true,
          translate: ['100%', 0, 0],
        },
      })"
      style="--swiper-theme-color: var(--color-primary);">
      <swiper-slide
          v-for="(slide, index) in section?.items"
          :key="index">
        <NuxtImg v-if="slide?.image && !slide?.video" :src="slide.image?.url" :alt="slide?.title"
            sizes="100vw xs:428px sm:640px md:768px lg:1024px xl:1280px 2xl:1440px 3xl:1920px"
            :placeholder="[1920, 600, 75, 5]"
            class="absolute left-0 top-0 w-full h-full object-cover"
        />
        <video v-if="slide?.video" :src="slide.video?.url" autoplay loop playsinline muted
            :poster="slide?.image?.url" class="absolute left-0 top-0 w-full h-full object-cover"/>
        <div class="relative min-h-screen flex items-center">
          <div class="container flex flex-col gap-6">
            <h2 v-if="slide?.title" class="text-white text-heading-1">{{ slide.title }}</h2>
            <Description v-if="slide.description" :text="slide.description" white/>
            <Buttons v-if="slide.buttons" :items="slide.buttons"/>
          </div>
        </div>
      </swiper-slide>
    </swiper-container>
  </ClientOnly>
</template>

<script setup>
import Description from "~/components/ui/typography/Description.vue";

defineProps({
  section: Object,
})
</script>