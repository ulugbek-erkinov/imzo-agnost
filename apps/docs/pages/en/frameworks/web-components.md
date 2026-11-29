---
title: "E-IMZO with Web Components (CDN)"
description: "E-IMZO digital signatures in Web Components (CDN): login with a key or the ID card (QR), signing documents and verifying them on the backend. A complete working example."
---

# E-IMZO with Web Components (CDN)

One `<script>` tag, no build step: for PHP, Laravel Blade, Django templates and plain HTML. Elements: `<imzo-status>`, `<imzo-key-picker>`, `<imzo-sign-button>`, `<imzo-mobile-qr>`.

::: tip
The code on this page comes from `examples/` and is clicked through in a real browser on every pull request.
:::

## Install

```sh
npm i @imzokit/elements
```

## Page

<<< @/../../../examples/frontend/web-components/index.html{html} [index.html]

## Demo mode (no E-IMZO)

Open the example with `?mock` to sign with a fake key, and point the backend at `npx imzokit mock-server`. You can click through every flow with no E-IMZO, VPN or API key.

## Full example

[`examples/frontend/web-components`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/web-components) · Pair it with any backend: [Express](/en/frameworks/node-express), [FastAPI](/en/frameworks/fastapi), [Laravel](/en/frameworks/laravel), [Go](/en/frameworks/go) and more. They all follow the same [API contract](/en/examples/contract).
