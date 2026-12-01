<template>
  <div class="relative flex flex-col gap-10">
    <Swiper
        :modules="[Pagination, Autoplay]"
        :loop="true"
        :autoplay="{delay: 5000, disableOnInteraction: false}"
        :slides-per-view="3"
        :breakpoints="{
          0: { slidesPerView: 1, spaceBetween: 0 },
          640: { slidesPerView: 2, spaceBetween: 24 },
          768: { slidesPerView: 2, spaceBetween: 30 },
          1024: { slidesPerView: 3, spaceBetween: 30 },
        }"
        :initial-slide="activeIndex"
        :pagination="{
          el: '.' + paginationClass,
          clickable: true,
        }"
        @swiper="onSwiper"
        @slideChange="onSlideChange"
        class="w-full"
        style="--swiper-pagination-bottom:-16px"
    >
      <SwiperSlide v-for="(slide, index) in sliders" :key="index" class="">
        <slot :item="slide" :index="index"/>
      </SwiperSlide>
    </Swiper>

    <div v-if="showNavigation" class="flex gap-6 items-center justify-center">
      <ButtonArrowLeft @click="goPrev"/>
      <div>
        <div :class="paginationClass" class="flex gap-2"/>
      </div>
      <ButtonArrowRight @click="goNext"/>
    </div>
  </div>
</template>

<script setup>
import {Swiper, SwiperSlide} from 'swiper/vue';
import {Pagination, Autoplay} from 'swiper/modules';
import {useWindowSize} from '@vueuse/core';
import 'swiper/css';
import 'swiper/css/pagination';
import ButtonArrowLeft from '~/components/ui/buttons/ButtonArrowLeft.vue';
import ButtonArrowRight from '~/components/ui/buttons/ButtonArrowRight.vue';

const props = defineProps({
  section: Object,
  sliders: Array,
});

const baseId = props.section?.id;
const paginationClass = `custom-swiper-pagination-${String(baseId).replace(/[^a-zA-Z0-9_-]/g, '-')}`;

const {width} = useWindowSize();

const currentSlidesPerView = computed(() => {
  if (width.value < 640) return 1;
  if (width.value < 768) return 2;
  if (width.value < 1024) return 2;
  return 3;
});

const showNavigation = computed(() => {
  return props.sliders?.length > currentSlidesPerView.value;
});

const activeIndex = ref(0);
const swiperInstance = ref(null);

const onSwiper = (swiper) => {
  swiperInstance.value = swiper;
};

const onSlideChange = (swiper) => {
  activeIndex.value = swiper.realIndex;
};

const goPrev = () => {
  swiperInstance.value?.slidePrev();
};

const goNext = () => {
  swiperInstance.value?.slideNext();
};
</script>
