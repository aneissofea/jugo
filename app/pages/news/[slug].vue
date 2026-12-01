<template>
  <div class="container">
    <h1 v-if="page?.title" class="text-heading-1">{{ page.title }}</h1>
    <div v-if="page?.description" v-html="page.description" class="rich-text"/>
  </div>

</template>

<script setup>
import {useWebPageSchema, useArticleSchema, useBreadcrumbSchema} from '~/composables/useSchemaOrg.js';
import {getNewsArticle} from '~/composables/useContentData.js';

const route = useRoute();
const config = useRuntimeConfig();

// Throws a 404 error when the slug doesn't exist, so page is set below.
const {data: page} = await getNewsArticle(route.params.slug);

useSeoMeta(composeSeoMeta(page.value));

useWebPageSchema({
  ...page.value,
  url: config.public.siteUrl + route.fullPath,
})

useArticleSchema({
  ...page.value,
  url: config.public.siteUrl + route.fullPath,
});

useBreadcrumbSchema([
  {name: 'Home', url: config.public.siteUrl},
  {name: 'News', url: `${config.public.siteUrl}/news`},
  {name: page?.value?.title || '', url: `${config.public.siteUrl}${route.fullPath}`},
]);
</script>