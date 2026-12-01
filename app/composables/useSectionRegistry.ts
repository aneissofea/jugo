import {type Component, defineAsyncComponent} from 'vue';

/**
 * Section component registry for dynamic component loading.
 * Maps kebab-case section names to their Vue components.
 */
const sectionRegistry: Record<string, Component> = {
  'hero-slideshow': defineAsyncComponent(
      () => import('~/components/sections/SectionHeroSlideshow.vue')),
  'hero-banner': defineAsyncComponent(
      () => import('~/components/sections/SectionBanner.vue')),
  'sliders': defineAsyncComponent(
      () => import('~/components/sections/SectionSliders.vue')),
};

export function useSectionRegistry() {
  /**
   * Get a section component by its kebab-case name.
   * Returns undefined if the component doesn't exist.
   */
  function getSectionComponent(name: string): Component | undefined {
    return sectionRegistry[name];
  }

  return {
    getSectionComponent,
  };
}
