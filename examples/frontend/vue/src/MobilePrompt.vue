<script setup lang="ts">
import type { MobilePrompt } from '@imzokit/vue';

defineProps<{ prompt: MobilePrompt | undefined }>();
</script>

<!-- QR code on desktops, "open E-IMZO" link on phones. The SVG is generated locally. -->
<template>
  <div v-if="prompt?.type === 'qr'" class="qr">
    <div v-html="prompt.svg" />
    <p>E-IMZO ilovasida QR kodni skanerlang</p>
  </div>
  <a v-else-if="prompt?.type === 'deeplink'" :href="prompt.url">E-IMZO ilovasini ochish</a>
</template>
