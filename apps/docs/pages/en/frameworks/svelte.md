---
title: "E-IMZO with Svelte"
description: "E-IMZO digital signatures in Svelte: login with a key or the ID card (QR), signing documents and verifying them on the backend. A complete working example."
---

# E-IMZO with Svelte

Stores for Svelte 4/5 and SvelteKit. Create them in one module and read them with `$` anywhere: `$imzo`, `$keys`, `$login.pending`, `$prompt`.

::: tip
The code on this page comes from `examples/` and is clicked through in a real browser on every pull request.
:::

## Install

```sh
npm i @imzokit/svelte
```

## 1. Stores

<<< @/../../../examples/frontend/svelte/src/imzo.ts{ts} [imzo.ts]

## 2. Component

<<< @/../../../examples/frontend/svelte/src/App.svelte{svelte} [App.svelte]

## API

| | |
| --- | --- |
| `imzoStore(options | store)` | `$imzo` (ImzoSnapshot) and `.store` |
| `keysStore(store)` | `$keys` and `.refresh()` |
| `loginStore<U>(store, endpoints?)` | `$login` (`pending`, `error`, `result`), `.run()`, `.prompt`, `.event` |
| `signStore(store)` / `mobileSignStore(store)` | Same shape |

Reference for every framework: [Hooks and composables](/en/reference/composables).

## Demo mode (no E-IMZO)

Open the example with `?mock` to sign with a fake key, and point the backend at `npx imzokit mock-server`. You can click through every flow with no E-IMZO, VPN or API key.

## Full example

[`examples/frontend/svelte`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/svelte) · Pair it with any backend: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) and more. They all follow the same [API contract](/en/examples/contract).
