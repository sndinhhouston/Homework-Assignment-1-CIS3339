<script setup>
defineProps({
  error: { type: String, default: '' },
  success: { type: String, default: '' },
  loading: { type: Boolean, default: false }
});
</script>

<template>
  <div aria-live="polite">
    <p v-if="loading" class="message loading">Loading...</p>
    <p v-if="error" class="message error">{{ error }}</p>
    <p v-if="success" class="message success">{{ success }}</p>
  </div>
</template>
