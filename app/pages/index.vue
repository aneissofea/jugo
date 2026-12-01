<template>
  <div>
    <h1 class="sr-only">Home</h1>
    <div v-if="page?.sections">
      <template v-for="(section, index) in page?.sections" :key="index">
        <component :is="getSectionComponent(section.type)" :section="section"/>
      </template>
    </div>
  </div>
</template>

<script setup>
import {useSectionRegistry} from '~/composables/useSectionRegistry.js';
import {getPage, getSiteConstants} from '~/composables/useContentData.js';
import {
  useLocalBusiness,
  useWebsiteSchema,
} from '~/composables/useSchemaOrg.js';
import {sanitizeHtml} from '~/utils/sanitizeHtml.js';

const {getSectionComponent} = useSectionRegistry();

const {data: siteConstant} = await getSiteConstants();
const {data: page} = await getPage('home');

const socialMediaLinks = computed(() => {
  const urls = [];
  const socialMediaLinks = siteConstant?.value?.social_media_links;

  if (socialMediaLinks) {
    socialMediaLinks.forEach(link => {
      urls.push(link?.url);
    });
  }

  return urls;
});

if (page?.value) {
  useSeoMeta(composeSeoMeta(page.value));
}

if (siteConstant?.value) {
  useLocalBusiness({
    type: 'Organization',
    name: siteConstant.value.companyName,
    logo: siteConstant.value.logo?.url,
    image: siteConstant.value.logo?.url,
    description: siteConstant.value.description,
    telephone: siteConstant.value.phone,
    address: sanitizeHtml(siteConstant.value.address),
    geo: {
      latitude: siteConstant.value.latitude,
      longitude: siteConstant.value.longitude,
    },
    openingHours: siteConstant.value.opening_hours || [],
    sameAs: socialMediaLinks.value,
    contactPoint: {
      type: 'customer service',
      telephone: siteConstant.value.phone,
      email: siteConstant.value.email,
    },
  });
}
useWebsiteSchema();
</script>