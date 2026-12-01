<template>
  <header class="relative w-full z-10 bg-white">
    <!-- Desktop Menubar -->
    <Menubar
        :model="mainMenu?.items"
        class="container rounded-none bg-transparent border-none"
        :pt="{ rootlist: 'list-none', submenu: 'list-none', button: 'hidden'}"
    >
      <template #start>
        <a href="/">
          <img src="/logo.png" alt="Nuxt 4 Boilerplate" class="max-h-10"/>
        </a>
      </template>
      <template #item="{ item, root }">
        <NuxtLink :to="item.url" :target="item.target">
          {{ item.label }}
          <span v-if="item?.items?.length > 0"
              :class="root ? 'pi pi-angle-down' : 'pi pi-angle-right'"/>
        </NuxtLink>
      </template>
      <template #end>
        <div class="flex items-center gap-4">
          <div v-if="additionalMenu?.items?.length > 0" class="flex items-center gap-4">
            <Button v-for="(item, key) in additionalMenu.items" as="a" :to="item.url"
                :target="item.target" :key="key">
              {{ item.label }}
            </Button>
          </div>
          <Button icon="pi pi-search" variant="text" rounded aria-label="Search"
              @click="openSearch"/>
          <Button
              icon="pi pi-bars"
              variant="text"
              @click="drawerVisible = true"
              aria-label="Open menu"
              class="lg:hidden"
          />
        </div>
      </template>
    </Menubar>

    <!-- Mobile Drawer -->
    <Drawer
        v-model:visible="drawerVisible"
        position="right"
        :header="false"
        :show-close-icon="false"
        class="w-80"
    >
      <div class="flex items-center justify-between mb-6 pb-4 border-b">
        <NuxtLink to="/" @click="drawerVisible = false">
          <img src="/logo.png" alt="Nuxt 4 Boilerplate" class="max-h-10"/>
        </NuxtLink>
        <Button
            icon="pi pi-times"
            variant="text"
            @click="drawerVisible = false"
            aria-label="Close menu"
        />
      </div>

      <nav>
        <ul v-if="mainMenu?.items?.length > 0" class="list-none pl-0">
          <li v-for="item in mainMenu.items" :key="item.label">
            <div v-if="!item.items">
              <NuxtLink
                  :to="item.url"
                  :target="item.target"
                  @click="drawerVisible = false"
                  class="block px-4 py-3 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {{ item.label }}
              </NuxtLink>
            </div>

            <div v-else>
              <button
                  @click="toggleSubmenu(item.label)"
                  class="w-full px-4 py-3 hover:bg-gray-100 rounded-lg transition-colors flex items-center justify-between"
              >
                {{ item.label }}
                <span
                    class="pi pi-angle-right transition-transform"
                    :class="{ 'rotate-90': expandedItems.includes(item.label) }"
                />
              </button>

              <ul
                  v-if="expandedItems.includes(item.label)"
                  class="mt-2 ml-4 pl-0 list-none"
              >
                <li v-for="subItem in item.items" :key="subItem.label">
                  <NuxtLink
                      :to="subItem.url"
                      :target="subItem.target"
                      @click="drawerVisible = false"
                      class="block px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors text-sm"
                  >
                    {{ subItem.label }}
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </li>
        </ul>
        <div v-if="additionalMenu?.items?.length > 0" class="flex items-center gap-4">
          <Button v-for="(item, key) in additionalMenu.items" as="a" :to="item.url"
              :target="item.target" :key="key">
            {{ item.label }}
          </Button>
        </div>
      </nav>
    </Drawer>

    <!-- Search Popup -->
    <SiteSearchPopup/>
  </header>
</template>

<script setup>
import {Drawer} from 'primevue';
import {useSearchPopup} from '~/composables/useSearchPopup.js';
import {getMenu} from '~/composables/useContentData.js';

const {data: mainMenu} = await getMenu('header-main-menu');
const {data: additionalMenu} = await getMenu('header-additional-menu');

const drawerVisible = ref(false);
const {openSearch} = useSearchPopup();
const expandedItems = ref([]);

// Reset drawer state on route change
const router = useRouter();
router.afterEach(() => {
  drawerVisible.value = false;
  expandedItems.value = [];
});

const toggleSubmenu = (label) => {
  const index = expandedItems.value.indexOf(label);
  if (index > -1) {
    expandedItems.value.splice(index, 1);
  } else {
    expandedItems.value.push(label);
  }
};
</script>

<style scoped>
a {
  text-decoration: none;
}
</style>