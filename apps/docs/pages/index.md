---
layout: home
title: E-IMZO uchun zamonaviy SDK
titleTemplate: ImzoKit — E-IMZO elektron imzo SDK (React, Vue, Angular, Node.js, PHP, Python, Go, Java)
description: E-IMZO elektron raqamli imzo (ERI) integratsiyasi uchun ochiq kodli SDK. Kompyuterdagi E-IMZO, telefondagi ID-karta va e-imzo-server. React hooks, Vue composables, Angular signals va 10 ta backend uchun tayyor misollar.

hero:
  name: ImzoKit
  text: E-IMZO imzosi har qanday ilovada
  tagline: Kompyuterdagi E-IMZO, telefondagi ID-karta va e-imzo-server uchun bitta tiplangan API. React, Vue, Angular, Svelte, Node.js, Python, PHP, Go, Java.
  image:
    src: /logo.svg
    alt: ImzoKit
  actions:
    - theme: brand
      text: Tezkor start
      link: /start/quickstart
    - theme: alt
      text: Misollar
      link: /examples/
    - theme: alt
      text: GitHub
      link: https://github.com/ulugbek-erkinov/imzokit

features:
  - icon: 🔐
    title: Bitta API, barcha kanallar
    details: Kompyuterdagi E-IMZO (PFX, ID-karta, BAIK, CKC), telefondagi E-IMZO ID-CARD ilovasi va e-imzo-server.
  - icon: 🪝
    title: Hooks, composables, signals
    details: useLogin, useKeys, useSign, useMobileSign — React, Vue, Angular va Svelte uchun bir xil nomlar va bir xil xatti-harakat.
    link: /reference/composables
    linkText: API
  - icon: 🧪
    title: E-IMZO siz ham ishlaydi
    details: "`?mock` demo rejimi va `imzokit mock-server`: kalitsiz, VPN siz, istalgan tilda dasturlash va testlash."
    link: /guides/testing
  - icon: 🧩
    title: 17 ta tayyor misol
    details: 7 frontend, Expo ilova va 9 backend (Express, Fastify, Hono, NestJS, FastAPI, Django, PHP/Laravel, Go, Spring Boot). Har biri CI da tekshiriladi.
    link: /examples/
  - icon: 🛡️
    title: Xavfsiz sukut boʻyicha
    details: /backend/* brauzerga chiqmaydi, kalit IDlari faqat xotirada, VPN uzilishi “notoʻgʻri imzo” deb koʻrsatilmaydi.
  - icon: ⚡
    title: Yengil va tez
    details: Bogʻliqliksiz ESM paketlar, OzDSt 1106 xeshi 43 MiB/s, QR generator ichida. Web Components bitta skript (≈15 KB gzip).
---

## 30 soniyada

::: code-group

```sh [npm]
npm i @imzokit/react     # yoki @imzokit/vue, @imzokit/angular, @imzokit/svelte, @imzokit/core
npm i @imzokit/server    # backend (Node, Bun, Deno)
```

```sh [pnpm]
pnpm add @imzokit/react
pnpm add @imzokit/server
```

:::

<<< @/../../../examples/frontend/react/src/App.tsx#app{tsx} [App.tsx (React)]

Toʻliq misol: [React](/frameworks/react) · [Vue](/frameworks/vue) · [Angular](/frameworks/angular) · [Svelte](/frameworks/svelte) · [Backend](/frameworks/node-express)
