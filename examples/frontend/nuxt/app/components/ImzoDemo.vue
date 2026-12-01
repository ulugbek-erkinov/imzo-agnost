<script setup lang="ts">
import {
  describeStatus,
  type LoginReply,
  type VerifyReply,
  verifyDocument,
} from '@examples/shared/api';
import { MOCK } from '@examples/shared/imzo';
import { keyRefId, keyRefLabel, useImzo, useKeys, useLogin, useSign } from '@imzokit/vue';

const { state } = useImzo(); // reactive connection state
const { keys } = useKeys(); // desktop keys, loaded when E-IMZO is ready
const login = useLogin<LoginReply>(); // challenge → sign → POST /api/auth/login
const sign = useSign();

const chosen = ref<string>();
const key = computed(() => keys.value.find((k) => keyRefId(k) === chosen.value) ?? keys.value[0]);
const keyId = computed({
  get: () => (key.value ? keyRefId(key.value) : undefined),
  set: (id) => (chosen.value = id),
});
const desktop = computed(() => state.value.channel === 'desktop');
const user = computed(() => login.result.value?.user);

const text = ref('Shartnoma №1. Tomonlar quyidagilarga kelishdilar…');
const verified = ref<VerifyReply>();
const error = ref<string>();

async function signAndVerify() {
  if (!key.value) return;
  error.value = undefined;
  try {
    const { pkcs7 } = await sign.run(key.value, text.value);
    verified.value = await verifyDocument(text.value, pkcs7); // the server route verifies
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  }
}
</script>

<template>
  <p class="status">{{ describeStatus(state) }} <span v-if="MOCK" class="badge">demo</span></p>

  <section>
    <h2>1. Kirish</h2>
    <select v-if="desktop" v-model="keyId" aria-label="Kalit">
      <option v-for="k in keys" :key="keyRefId(k)" :value="keyRefId(k)">{{ keyRefLabel(k) }}</option>
    </select>
    <p class="row">
      <button v-if="desktop" type="button" :disabled="login.pending.value || !key" @click="key && login.run(key).catch(() => {})">
        Kalit bilan kirish
      </button>
      <button type="button" class="secondary" :disabled="login.pending.value" @click="login.run('mobile').catch(() => {})">
        E-IMZO ilovasi (ID-karta)
      </button>
    </p>
    <!-- QR / deeplink stays visible while the app signs. The SVG is generated locally. -->
    <div v-if="login.prompt.value?.type === 'qr'" class="qr">
      <div v-html="login.prompt.value.svg" />
      <p>E-IMZO ilovasida QR kodni skanerlang</p>
    </div>
    <a v-else-if="login.prompt.value?.type === 'deeplink'" :href="login.prompt.value.url">E-IMZO ilovasini ochish</a>
    <template v-if="user">
      <p class="ok">Kirdingiz ✓</p>
      <dl>
        <dt>F.I.Sh.</dt><dd>{{ user.name }}</dd>
        <dt>JShShIR</dt><dd>{{ user.pinfl ?? '—' }}</dd>
        <dt>STIR</dt><dd>{{ user.tin ?? '—' }}</dd>
      </dl>
    </template>
    <p v-if="login.error.value" class="error">{{ login.error.value.message }}</p>
  </section>

  <section>
    <h2>2. Hujjat imzolash</h2>
    <textarea v-model="text" />
    <button type="button" :disabled="sign.pending.value || !key" @click="signAndVerify">Imzolash va tekshirish</button>
    <p v-for="s in verified?.signers" :key="s.serialNumber" class="ok">
      ✓ {{ s.name }} imzoladi ({{ s.signingTime }}), sertifikat {{ s.serialNumber }}
    </p>
    <p v-if="error" class="error">{{ error }}</p>
  </section>
</template>
