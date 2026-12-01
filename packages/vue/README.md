# @imzokit/vue

Vue 3 composables for E-IMZO: login with a desktop key or the ID card, signing, keys.

```sh
npm i @imzokit/vue
```

## Usage

```vue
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
```

## API

| | |
| --- | --- |
| `createImzoPlugin(options)` | `app.use(...)`: creates the store, connects, cleans up |
| `useImzo()` | `{ state: ShallowRef<ImzoSnapshot>, store }` |
| `useKeys()` | `{ keys, loading }` as refs, plus `refresh()` |
| `useLogin<U>(endpoints?)` | `{ run, pending, error, result, prompt, event, reset }` as refs |
| `useSign()` / `useMobileSign()` | The same shape |

## Links

- Documentation: [Oʻzbekcha](https://ulugbek-erkinov.github.io/imzokit/frameworks/vue) · [English](https://ulugbek-erkinov.github.io/imzokit/en/frameworks/vue) · [Русский](https://ulugbek-erkinov.github.io/imzokit/ru/frameworks/vue)
- Examples for React, Vue, Angular, Svelte, Next.js, Nuxt, Express, FastAPI, Laravel, Go, Spring Boot: [examples](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples)
- Source: [packages/vue](https://github.com/ulugbek-erkinov/imzokit/tree/main/packages/vue)

Part of [ImzoKit](https://github.com/ulugbek-erkinov/imzokit), the E-IMZO SDK (E-IMZO, ERI, ЭЦП, elektron raqamli imzo).
ImzoKit is an independent project and is not affiliated with the developer of E-IMZO. License: ISC.
