---
title: "E-IMZO with Nuxt"
description: "E-IMZO digital signatures in Nuxt: login with a key or the ID card (QR), signing documents and verifying them on the backend. A complete working example."
---

# E-IMZO with Nuxt

Frontend and backend in one Nuxt 4 app. Nitro server routes use `createImzoHandlers` and `createFrontendProxy`; the page uses the Vue composables, with the plugin in `app/plugins/*.client.ts`.

::: tip
The code on this page comes from `examples/` and is clicked through in a real browser on every pull request.
:::

## Install

```sh
npm i @imzokit/vue @imzokit/server
```

## 1. Client plugin

<<< @/../../../examples/frontend/nuxt/app/plugins/imzokit.client.ts{ts} [app/plugins/imzokit.client.ts]

## 2. Server side

<<< @/../../../examples/frontend/nuxt/server/utils/imzo.ts{ts} [server/utils/imzo.ts]

## 3. Login endpoint

<<< @/../../../examples/frontend/nuxt/server/api/auth/login.post.ts{ts} [server/api/auth/login.post.ts]

## 4. Component

<<< @/../../../examples/frontend/nuxt/app/components/ImzoDemo.vue{vue} [app/components/ImzoDemo.vue]

## 5. Configuration

<<< @/../../../examples/frontend/nuxt/nuxt.config.ts{ts} [nuxt.config.ts]

## Demo mode (no E-IMZO)

Open the example with `?mock` to sign with a fake key, and point the backend at `npx imzokit mock-server`. You can click through every flow with no E-IMZO, VPN or API key.

## Full example

[`examples/frontend/nuxt`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/nuxt) · Pair it with any backend: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) and more. They all follow the same [API contract](/en/examples/contract).
