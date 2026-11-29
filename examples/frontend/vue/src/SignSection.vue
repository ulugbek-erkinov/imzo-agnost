<script setup lang="ts">
import { type VerifyReply, verifyDocument } from '@examples/shared/api';
import { type KeyRef, useSign } from '@imzokit/vue';
import { ref } from 'vue';

const props = defineProps<{ selected: KeyRef | undefined }>();
const text = ref('Shartnoma №1. Tomonlar quyidagilarga kelishdilar…');
const sign = useSign(); // { run, pending, error, result }
const verified = ref<VerifyReply>();
const error = ref<string>();

async function signAndVerify() {
  if (!props.selected) return;
  error.value = undefined;
  try {
    const { pkcs7 } = await sign.run(props.selected, text.value);
    verified.value = await verifyDocument(text.value, pkcs7); // the backend timestamps and verifies
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  }
}
</script>

<template>
  <section>
    <h2>2. Hujjat imzolash</h2>
    <textarea v-model="text" />
    <button type="button" :disabled="sign.pending.value || !selected" @click="signAndVerify">
      Imzolash va tekshirish
    </button>
    <p v-for="s in verified?.signers" :key="s.serialNumber" class="ok">
      ✓ {{ s.name }} imzoladi ({{ s.signingTime }}), sertifikat {{ s.serialNumber }}
    </p>
    <p v-if="error" class="error">{{ error }}</p>
  </section>
</template>
