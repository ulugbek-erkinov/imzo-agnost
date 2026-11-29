---
title: "E-IMZO with Angular"
description: "E-IMZO digital signatures in Angular: login with a key or the ID card (QR), signing documents and verifying them on the backend. A complete working example."
---

# E-IMZO with Angular

Signals for Angular: standalone components, no zone.js. `provideImzo` provides the store; `injectLogin`, `injectKeys`, `injectSign` and `injectMobileSign` are called in field initialisers and return `Signal`s.

::: tip
The code on this page comes from `examples/` and is clicked through in a real browser on every pull request.
:::

## Install

```sh
npm i @imzokit/angular
```

## 1. Provider

<<< @/../../../examples/frontend/angular/src/main.ts{ts} [main.ts]

## 2. State and keys: `injectImzo`, `injectKeys`

<<< @/../../../examples/frontend/angular/src/app/app.ts{ts} [app.ts]

## 3. Login: `injectLogin`

<<< @/../../../examples/frontend/angular/src/app/login-section.ts{ts} [login-section.ts]

## 4. Signing: `injectSign`

<<< @/../../../examples/frontend/angular/src/app/sign-section.ts{ts} [sign-section.ts]

## API

| | |
| --- | --- |
| `provideImzo(options)` | For `bootstrapApplication` providers |
| `injectImzo()` | `{ state: Signal<ImzoSnapshot>, store }` |
| `injectKeys()` | `{ keys: Signal, loading: Signal, refresh() }` |
| `injectLogin<U>(endpoints?)` | `{ run, pending(), error(), result(), prompt(), event(), reset }` |
| `injectSign()` / `injectMobileSign()` | Same shape |

Reference for every framework: [Hooks and composables](/en/reference/composables).

## Demo mode (no E-IMZO)

Open the example with `?mock` to sign with a fake key, and point the backend at `npx imzokit mock-server`. You can click through every flow with no E-IMZO, VPN or API key.

## Full example

[`examples/frontend/angular`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/angular) · Pair it with any backend: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) and more. They all follow the same [API contract](/en/examples/contract).
