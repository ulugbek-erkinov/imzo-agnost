<script setup lang="ts">
import type { LoginReply } from '@examples/shared/api';
import { type KeyRef, keyRefId, keyRefLabel, useLogin } from '@imzokit/vue';
import { computed } from 'vue';
import MobilePrompt from './MobilePrompt.vue';

const props = defineProps<{
  keys: readonly KeyRef[];
  selected: KeyRef | undefined;
  desktop: boolean;
}>();
const keyId = defineModel<string>('keyId');

// Challenge → sign → POST /api/auth/login (or the E-IMZO app via QR / deeplink).
const login = useLogin<LoginReply>();
const user = computed(() => login.result.value?.user);

const withKey = () => props.selected && login.run(props.selected).catch(() => {});
const withMobile = () => login.run('mobile').catch(() => {});
</script>

<template>
  <section>
    <h2>1. Kirish</h2>
    <select v-if="desktop" v-model="keyId" aria-label="Kalit">
      <option v-for="k in keys" :key="keyRefId(k)" :value="keyRefId(k)">{{ keyRefLabel(k) }}</option>
    </select>
    <p class="row">
      <button v-if="desktop" type="button" :disabled="login.pending.value || !selected" @click="withKey">
        Kalit bilan kirish
      </button>
      <button type="button" class="secondary" :disabled="login.pending.value" @click="withMobile">
        E-IMZO ilovasi (ID-karta)
      </button>
    </p>
    <MobilePrompt :prompt="login.prompt.value" />
    <template v-if="user">
      <p class="ok">Kirdingiz ✓</p>
      <dl>
        <dt>F.I.Sh.</dt>
        <dd>{{ user.name }}</dd>
        <dt>JShShIR</dt>
        <dd>{{ user.pinfl ?? '—' }}</dd>
        <dt>STIR</dt>
        <dd>{{ user.tin ?? '—' }}</dd>
      </dl>
    </template>
    <p v-if="login.error.value" class="error">{{ login.error.value.message }}</p>
  </section>
</template>
