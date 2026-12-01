<template>
  <label class="block mb-2">
    <slot/>
    <span v-if="required" class="text-red-500">*</span>
  </label>
</template>

<script setup>
defineProps({
  required: {
    type: Boolean,
    default: false,
  },
  primary: {
    type: Boolean,
    default: false,
  },
});
</script>
