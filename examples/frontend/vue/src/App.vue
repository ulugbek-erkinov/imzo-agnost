<script setup lang="ts">
import { describeStatus } from '@examples/shared/api';
import { MOCK } from '@examples/shared/imzo';
import { keyRefId, useImzo, useKeys } from '@imzokit/vue';
import { computed, ref } from 'vue';
import LoginSection from './LoginSection.vue';
import SignSection from './SignSection.vue';

const { state } = useImzo(); // reactive connection state
const { keys } = useKeys(); // desktop keys, loaded when E-IMZO is ready
const chosen = ref<string>();
const key = computed(() => keys.value.find((k) => keyRefId(k) === chosen.value) ?? keys.value[0]);
// The select shows the first key until the user picks another one.
const keyId = computed({
  get: () => (key.value ? keyRefId(key.value) : undefined),
  set: (id) => (chosen.value = id),
});
</script>

<template>
  <h1>ImzoKit · Vue</h1>
  <p class="status">
    {{ describeStatus(state) }} <span v-if="MOCK" class="badge">demo</span>
  </p>
  <LoginSection v-model:key-id="keyId" :keys="keys" :selected="key" :desktop="state.channel === 'desktop'" />
  <SignSection :selected="key" />
</template>
