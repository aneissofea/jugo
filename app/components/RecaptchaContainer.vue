<template>
  <div class="flex flex-col items-start">
    <div ref="containerRef"></div>
    <p v-if="error" class="mt-1 text-sm text-red-600">
      {{ error }}
    </p>
    <p v-if="!isReady" class="mt-1 text-sm text-gray-600">
      Loading reCAPTCHA...
    </p>
  </div>
</template>

<script setup>
import {useRecaptcha} from '~/composables/useRecaptcha.js';

const props = defineProps({
  theme: {
    type: String,
    default: 'light',
  },
  size: {
    type: String,
    default: 'normal',
  },
  onVerify: {
    type: Function,
    default: (_token) => {
      // console.log('reCAPTCHA verified:', token);
    },
  },
  onExpired: {
    type: Function,
    default: () => {
      console.log('reCAPTCHA expired');
    },
  },
  onError: {
    type: Function,
    default: (error) => {
      console.error('reCAPTCHA error:', error);
    },
  },
});
const containerRef = ref(null);
const error = ref(null);
const isReady = ref(false);

const recaptcha = useRecaptcha({
  theme: props.theme,
  size: props.size,
});

// Initialize reCAPTCHA when component is mounted
onMounted(async () => {
  // Wait a tick to ensure the element is in the DOM
  await nextTick();

  if (!containerRef.value) {
    error.value = 'Container element not found';
    return;
  }

  try {
    const success = await recaptcha.initialize(containerRef.value, {
      onSuccess: (token) => props.onVerify(token),
      onExpired: () => props.onExpired(),
      onError: (err) => props.onError(err),
    });

    if (success) {
      isReady.value = true;
    }
  } catch (err) {
    error.value = err.message;
    console.error('Failed to initialize reCAPTCHA:', err);
  }
});

// Expose methods to parent component
defineExpose({
  getResponse: () => recaptcha.getResponse(),
  reset: () => recaptcha.reset(),
  isReady: computed(() => isReady.value),
});
</script>
