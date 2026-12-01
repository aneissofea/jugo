<template>
  <footer class="footer bg-primary-300">
    <div class="container">
      <div class="grid grid-cols-1 lg:grid-cols-3">
        <div>
          <a href="/">
            <img src="/logo.png" alt="Nuxt 4 Boilerplate" class="max-h-10"/>
          </a>
          <div v-if="siteConstant?.address" v-html="siteConstant.address" class="rich-text"/>
        </div>
        <ul v-if="footerMenu?.items?.length > 0" class="list-none">
          <li v-for="(item, index) in footerMenu?.items" :key="index">
            <NuxtLink :to="item?.url" :target="item?.target">
              {{ item?.label }}
            </NuxtLink>
          </li>
        </ul>
        <ul v-if="siteConstant?.social_media_links?.length > 0" class="flex items-center gap-x-2 list-none">
          <li v-for="(item, index) in siteConstant.social_media_links" :key="index">
            <a :href="item?.url" target="_blank">
              <img v-if="item?.icon?.url" :src="item.icon.url" :alt="item?.label" />
              <span v-else :class="item?.iconClass"/>
            </a>
          </li>
        </ul>
      </div>
    </div>
    <div class="container">
      <div class="grid grid-cols-1 lg:grid-cols-2">
        <div>
          © Copyright {{ new Date().getFullYear() }} {{ siteConstant?.companyName }}
        </div>
        <ul v-if="legalComplianceMenu?.items?.length > 0"
            class="flex align-center divide-x-2 divide-black list-none">
          <li v-for="(item, index) in legalComplianceMenu.items" :key="index">
            <NuxtLink :to="item?.url" :target="item?.target">
              {{ item?.label }}
            </NuxtLink>
          </li>
        </ul>
      </div>
    </div>
  </footer>
</template>

<script setup>
import {getMenu, getSiteConstants} from '~/composables/useContentData.js';

const {data: siteConstant} = await getSiteConstants();
const {data: footerMenu} = await getMenu('footer-menu');
const {data: legalComplianceMenu} = await getMenu('legal-compliance-menu');
</script>