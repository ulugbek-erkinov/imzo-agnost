---
title: "E-IMZO with Vanilla JS / TypeScript"
description: "E-IMZO digital signatures in Vanilla JS / TypeScript: login with a key or the ID card (QR), signing documents and verifying them on the backend. A complete working example."
---

# E-IMZO with Vanilla JS / TypeScript

No framework: `createImzo` for the store, `createLogin` for the login flow, `autoLoadKeys` for keys. Everything works through `subscribe`/`getSnapshot`.

::: tip
The code on this page comes from `examples/` and is clicked through in a real browser on every pull request.
:::

## Install

```sh
npm i @imzokit/core
```

## Page

<<< @/../../../examples/frontend/vanilla/index.html{html} [index.html]

## Code

<<< @/../../../examples/frontend/vanilla/src/main.ts{ts} [main.ts]

## Demo mode (no E-IMZO)

Open the example with `?mock` to sign with a fake key, and point the backend at `npx imzokit mock-server`. You can click through every flow with no E-IMZO, VPN or API key.

## Full example

[`examples/frontend/vanilla`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/vanilla) · Pair it with any backend: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) and more. They all follow the same [API contract](/en/examples/contract).
