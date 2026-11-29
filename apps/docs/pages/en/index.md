---
layout: home
title: Modern SDK for E-IMZO
titleTemplate: ImzoKit — E-IMZO digital signature SDK (React, Vue, Angular, Node.js, PHP, Python, Go, Java)
description: Open-source SDK for E-IMZO electronic digital signatures in Uzbekistan. Desktop E-IMZO, the ID card on phones and e-imzo-server. React hooks, Vue composables, Angular signals and ready examples for 9 backends.

hero:
  name: ImzoKit
  text: E-IMZO signatures in any app
  tagline: One typed API for desktop E-IMZO, the ID card on phones and e-imzo-server. React, Vue, Angular, Svelte, Node.js, Python, PHP, Go, Java.
  image:
    src: /logo.svg
    alt: ImzoKit
  actions:
    - theme: brand
      text: Quick start
      link: /en/start/quickstart
    - theme: alt
      text: Examples
      link: /en/examples/
    - theme: alt
      text: GitHub
      link: https://github.com/ulugbek-erkinov/imzokit

features:
  - icon: 🔐
    title: One API, every channel
    details: Desktop E-IMZO (PFX, ID card, BAIK, CKC), the E-IMZO ID-CARD phone app and e-imzo-server.
  - icon: 🪝
    title: Hooks, composables, signals
    details: useLogin, useKeys, useSign, useMobileSign — the same names and the same behaviour in React, Vue, Angular and Svelte.
    link: /en/reference/composables
    linkText: API
  - icon: 🧪
    title: Works without E-IMZO
    details: "`?mock` demo mode and `imzokit mock-server`: develop and test with no key, no VPN, in any language."
    link: /en/guides/testing
  - icon: 🧩
    title: 17 runnable examples
    details: 7 frontends, an Expo app and 9 backends (Express, Fastify, Hono, NestJS, FastAPI, Django, PHP/Laravel, Go, Spring Boot), each checked in CI.
    link: /en/examples/
  - icon: 🛡️
    title: Secure by default
    details: /backend/* never reaches the browser, key ids live only in memory, a VPN outage is never shown as "invalid signature".
  - icon: ⚡
    title: Small and fast
    details: Dependency-free ESM packages, OzDSt 1106 hashing at 43 MiB/s, a built-in QR encoder. Web Components in one script (≈15 KB gzip).
---

## In 30 seconds

::: code-group

```sh [npm]
npm i @imzokit/react     # or @imzokit/vue, @imzokit/angular, @imzokit/svelte, @imzokit/core
npm i @imzokit/server    # backend (Node, Bun, Deno)
```

```sh [pnpm]
pnpm add @imzokit/react
pnpm add @imzokit/server
```

:::

<<< @/../../../examples/frontend/react/src/App.tsx#app{tsx} [App.tsx (React)]

Full examples: [React](/en/frameworks/react) · [Vue](/en/frameworks/vue) · [Angular](/en/frameworks/angular) · [Svelte](/en/frameworks/svelte) · [Backend](/en/frameworks/node-express)
