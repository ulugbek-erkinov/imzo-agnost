<!-- main.ts: app.use(createImzoPlugin({ mobile: '/frontend/mobile' })) -->
<script setup lang="ts">
import { keyRefId, keyRefLabel, useKeys, useLogin } from '@imzokit/vue';

const { keys } = useKeys(); // desktop E-IMZO keys
const login = useLogin<{ user: { name: string } }>(); // challenge → sign → your backend
</script>

<template>
  <p v-if="login.result.value">Salom, {{ login.result.value.user.name }}</p>
  <template v-else>
    <button v-for="key in keys" :key="keyRefId(key)" @click="login.run(key)">{{ keyRefLabel(key) }}</button>
    <button @click="login.run('mobile')">E-IMZO ilovasi (ID-karta)</button>
    <div v-if="login.prompt.value?.type === 'qr'" v-html="login.prompt.value.svg" />
  </template>
</template>
