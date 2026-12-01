<template>
  <div v-if="items?.length" class="flex flex-wrap gap-2">
    <NuxtLink v-for="(button, index) in items"
              :key="index"
              :to="button?.url"
              :target="button?.target === '_blank' ? '_blank' : '_self'"
              :rel="button?.target === '_blank' ? 'noopener noreferrer' : undefined"
    >
      <component :is="buttonComponent(button)" :button="button">
        <i v-if="button?.iconClass && iconPos(button) === 'left'" :class="button.iconClass"/>
        <span>{{ button?.label }}</span>
        <i v-if="button?.iconClass && iconPos(button) === 'right'" :class="button.iconClass"/>
      </component>
    </NuxtLink>
  </div>
</template>

<script setup>
import PrimaryButton from "~/components/ui/buttons/PrimaryButton.vue";
import SecondaryButton from "~/components/ui/buttons/SecondaryButton.vue";

const props = defineProps({
  items: {
    type: Array,
    default: null,
  },
  primary: {type: Boolean},
  secondary: {type: Boolean},
});

const styleComponents = {
  Primary: PrimaryButton,
  Secondary: SecondaryButton,
};

/** The style a button falls back to when the content does not name one. */
const fallbackStyle = computed(() => {
  if (props.secondary) return 'Secondary';
  return 'Primary';
});

function buttonComponent(button) {
  return styleComponents[button?.style] || styleComponents[fallbackStyle.value];
}

/** Icon side, defaulting to the right as in the designs. */
function iconPos(button) {
  return button?.iconPos === 'left' ? 'left' : 'right';
}
</script>