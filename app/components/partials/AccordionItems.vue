<template>
  <div class="faq-accordion relative w-full ">
    <Accordion v-model:value="activeIndex" class=""
               expandIcon="pi pi-chevron-down text-primary"
               collapseIcon="pi pi-chevron-up text-primary">
      <AccordionPanel v-for="(item, index) in accordions" :key="index" :value="String(index)">
        <AccordionHeader class="flex justify-between rounded-none">
          <template #default="{ active }">
            <div class="flex-1 text-heading-6" :class="active ? 'text-primary' : 'text-surface-900'">
              {{ item.title }}
            </div>
          </template>
          <!-- May use the commented below if need to use img for the icons, may remove expandIcon and collapseIcon in the above -->
<!--          <template #toggleicon="{ active }">-->
<!--            <i class="pi pi-chevron-up w-5 h-5 rounded-full transition-transform duration-500 ease-in-out"-->
<!--               :class="active ? 'text-primary' : 'text-gray-400 rotate-180'" />-->
<!--          </template>-->
        </AccordionHeader>
        <AccordionContent>
          <Description v-if="item.description" :text="item.description"/>
        </AccordionContent>
      </AccordionPanel>
    </Accordion>
  </div>
</template>

<script setup>
import Description from "~/components/ui/typography/Description.vue";

defineProps({
  accordions: Object,
});

// Open panel (single-open). Optional v-model — falls back to the first panel when the parent doesn't bind it.
const activeIndex = defineModel('activeIndex', { default: '0' });
</script>

<style scoped>
.faq-accordion :deep(.p-accordion) {
  display: flex;
  flex-direction: column;
}

.faq-accordion :deep(.p-accordionpanel) {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 30px 16px;
  border-bottom: 1px solid var(--color-gray-300);
  transition: background-color 0.2s ease;
}

.faq-accordion :deep(.p-accordionpanel[data-p-active="true"]) {
  text-align: left;
}

.faq-accordion :deep(.p-accordionheader) {
  text-align: left;
  background-color: transparent;
  padding: 0;
}

.faq-accordion :deep(.p-accordionheader[data-p-active="true"]) {
  background-color: var(--color-secondary-50);
}

.faq-accordion :deep(.p-accordioncontent-content) {
  background-color: var(--color-secondary-50);
  padding: 0;
}
</style>