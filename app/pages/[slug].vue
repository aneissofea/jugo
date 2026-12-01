<template>
  <div>
    <SectionBanner :section="page"/>
    <div class="container">
      <h1 v-if="page?.title" class="text-heading-1">{{ page.title }}</h1>
      <div v-if="page?.description" v-html="page.description" class="rich-text"/>
    </div>
    <div v-if="page?.sections">
      <template v-for="(section, index) in page?.sections" :key="index">
        <component :is="getSectionComponent(section.type)" :section="section"/>
      </template>
    </div>
  </div>
</template>

<script setup>
import SectionBanner from '~/components/sections/SectionBanner.vue';
import {useSectionRegistry} from '~/composables/useSectionRegistry.ts';
import {getPage} from '~/composables/useContentData.js';
import {useWebPageSchema, useBreadcrumbSchema} from '~/composables/useSchemaOrg.js';
import {isHiddenRoute} from '~~/shared/utils/hiddenRoutes';
import {HOME_SLUG} from '~~/shared/utils/contentSlug';

// Every content page other than '/', so pages created in the CMS render
// without a route file of their own. Delete this file if a project builds
// every page by hand; edit it when its pages need a different layout.
const route = useRoute();
const config = useRuntimeConfig();
const {getSectionComponent} = useSectionRegistry();

// The 'home' slug is '/' (index.vue), not a second copy at /home. Unpublished
// routes were dropped from the router; don't render them here instead
// (shared/utils/hiddenRoutes.ts).
if (route.params.slug === HOME_SLUG
    || (config.public.siteMode === 'production' && isHiddenRoute(route.path))) {
  throw createError({statusCode: 404, statusMessage: 'Page not found', fatal: true});
}

// Throws a 404 error when the slug doesn't exist, so page is set below.
const {data: page} = await getPage(route.params.slug);

useSeoMeta(composeSeoMeta(page.value));

useWebPageSchema({
  ...page.value,
  url: config.public.siteUrl + route.fullPath,
});

useBreadcrumbSchema([
  {name: 'Home', url: config.public.siteUrl},
  {name: page.value?.title || '', url: `${config.public.siteUrl}${route.fullPath}`},
]);
</script>
