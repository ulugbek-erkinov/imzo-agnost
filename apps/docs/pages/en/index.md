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
    title: 18 runnable examples
    details: 8 frontends (incl. Nuxt), an Expo app and 9 backends (Express, Fastify, Hono, NestJS, FastAPI, Django, PHP/Laravel, Go, Spring Boot), each checked in CI.
    link: /en/examples/
  - icon: 🛡️
    title: Secure by default
    details: /backend/* never reaches the browser, key ids live only in memory, a VPN outage is never shown as "invalid signature".
  - icon: ⚡
    title: Small and fast
    details: Dependency-free ESM packages, OzDSt 1106 hashing at 43 MiB/s, a built-in QR encoder. Web Components in one script (≈15 KB gzip).
---

## In a few minutes

### 1. Install

<!--@include: ../../snippets/home-install.md-->

### 2. Frontend: login is one call

The same API in four frameworks and plain JS. `run(key)` signs with desktop E-IMZO, `run('mobile')` with the ID card on a phone.

<!--@include: ../../snippets/home-frontend.md-->

### 3. Backend: ready endpoints

The browser never talks to e-imzo-server; your backend verifies. Node has a package; other languages need one small file.

<!--@include: ../../snippets/home-backend.md-->

## How it works

1. **The browser** gets a challenge from your backend (`/frontend/challenge`).
2. **E-IMZO** (desktop or phone) signs it with the user's key (PKCS#7).
3. **Your backend** sends it to e-imzo-server (`/backend/auth`) and gets the user: name, PINFL, TIN.

See everything: [Examples](/en/examples/) · [Hooks and composables](/en/reference/composables) · [e-imzo-server](/en/guides/e-imzo-server)
