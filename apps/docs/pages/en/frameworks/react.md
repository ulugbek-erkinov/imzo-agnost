---
title: "E-IMZO with React"
description: "E-IMZO digital signatures in React: login with a key or the ID card (QR), signing documents and verifying them on the backend. A complete working example."
---

# E-IMZO with React

Hooks for React 19. `ImzoProvider` creates the store and finds E-IMZO; `useLogin`, `useKeys`, `useSign` and `useMobileSign` return `pending`, `error` and `result` that re-render on change.

::: tip
The code on this page comes from `examples/` and is clicked through in a real browser on every pull request.
:::

## Install

```sh
npm i @imzokit/react
```

## 1. Provider

<<< @/../../../examples/frontend/react/src/main.tsx{tsx} [main.tsx]

## 2. State and keys: `useImzo`, `useKeys`

<<< @/../../../examples/frontend/react/src/App.tsx#app{tsx} [App.tsx]

## 3. Login: `useLogin`

<<< @/../../../examples/frontend/react/src/App.tsx#login{tsx} [App.tsx · LoginSection]

## 4. Signing: `useSign`

<<< @/../../../examples/frontend/react/src/App.tsx#sign{tsx} [App.tsx · SignSection]

## 5. QR code and deeplink: `prompt`

<<< @/../../../examples/frontend/react/src/MobilePrompt.tsx{tsx} [MobilePrompt.tsx]

## API

| | |
| --- | --- |
| `<ImzoProvider options store>` | Creates (or takes) the store, connects on mount, unloads keys on unmount |
| `useImzo()` | `ImzoSnapshot`: `status`, `channel`, `desktop`, `version`, `keys`, `error` |
| `useKeys()` | `{ keys, loading, refresh }`, loaded once desktop E-IMZO is ready |
| `useLogin<U>(endpoints?)` | `{ run(key | "mobile"), pending, error, result: U, prompt, event, reset }` |
| `useSign()` | `{ run(key, data, options?), pending, error, result, reset }` |
| `useMobileSign()` | `{ run({ auth: true } | { sign: data }), prompt, event, … }` |
| `useImzoStore()` | The `ImzoStore` itself, for code outside hooks |

Reference for every framework: [Hooks and composables](/en/reference/composables).

## Demo mode (no E-IMZO)

Open the example with `?mock` to sign with a fake key, and point the backend at `npx imzokit mock-server`. You can click through every flow with no E-IMZO, VPN or API key.

## Full example

[`examples/frontend/react`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/react) · Pair it with any backend: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) and more. They all follow the same [API contract](/en/examples/contract).
