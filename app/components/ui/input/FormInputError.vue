<template>
  <Message severity="error" variant="simple" class="mt-2" pt:text="text-sm">
    {{ message }}
  </Message>
</template>

<script setup>
import {Message} from 'primevue';

defineProps(['message']);
</script>
