---
title: "E-IMZO with Vue"
description: "E-IMZO digital signatures in Vue: login with a key or the ID card (QR), signing documents and verifying them on the backend. A complete working example."
---

# E-IMZO with Vue

Composables for Vue 3. `createImzoPlugin` provides the store to the app; `useLogin`, `useKeys`, `useSign` and `useMobileSign` return `ComputedRef`s you can use straight in templates.

::: tip
The code on this page comes from `examples/` and is clicked through in a real browser on every pull request.
:::

## Install

```sh
npm i @imzokit/vue
```

## 1. Plugin

<<< @/../../../examples/frontend/vue/src/main.ts{ts} [main.ts]

## 2. State and keys: `useImzo`, `useKeys`

<<< @/../../../examples/frontend/vue/src/App.vue{vue} [App.vue]

## 3. Login: `useLogin`

<<< @/../../../examples/frontend/vue/src/LoginSection.vue{vue} [LoginSection.vue]

## 4. Signing: `useSign`

<<< @/../../../examples/frontend/vue/src/SignSection.vue{vue} [SignSection.vue]

## 5. QR code and deeplink

<<< @/../../../examples/frontend/vue/src/MobilePrompt.vue{vue} [MobilePrompt.vue]

## API

| | |
| --- | --- |
| `createImzoPlugin(options | store)` | `app.use(...)`: store, connect, clean up on unmount |
| `useImzo()` | `{ state: ShallowRef<ImzoSnapshot>, store }` |
| `useKeys()` | `{ keys, loading }` as `ComputedRef`s, plus `refresh()` |
| `useLogin<U>(endpoints?)` | `{ run, pending, error, result, prompt, event, reset }` as refs |
| `useSign()` / `useMobileSign()` | Same shape; `run(key, data)` / `run(intent)` |

Reference for every framework: [Hooks and composables](/en/reference/composables).

## Demo mode (no E-IMZO)

Open the example with `?mock` to sign with a fake key, and point the backend at `npx imzokit mock-server`. You can click through every flow with no E-IMZO, VPN or API key.

## Full example

[`examples/frontend/vue`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/vue) · Pair it with any backend: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) and more. They all follow the same [API contract](/en/examples/contract).
