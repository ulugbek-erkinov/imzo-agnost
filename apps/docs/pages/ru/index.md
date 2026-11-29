---
layout: home
title: Современный SDK для E-IMZO
titleTemplate: ImzoKit — SDK электронной подписи E-IMZO (React, Vue, Angular, Node.js, PHP, Python, Go, Java)
description: Открытый SDK для электронной цифровой подписи (ЭЦП) E-IMZO в Узбекистане. E-IMZO на компьютере, ID-карта на телефоне и e-imzo-server. Хуки React, composables Vue, signals Angular и примеры для 9 бэкендов.

hero:
  name: ImzoKit
  text: Подпись E-IMZO в любом приложении
  tagline: Один типизированный API для E-IMZO на компьютере, ID-карты на телефоне и e-imzo-server. React, Vue, Angular, Svelte, Node.js, Python, PHP, Go, Java.
  image:
    src: /logo.svg
    alt: ImzoKit
  actions:
    - theme: brand
      text: Быстрый старт
      link: /ru/start/quickstart
    - theme: alt
      text: Примеры
      link: /en/examples/
    - theme: alt
      text: GitHub
      link: https://github.com/ulugbek-erkinov/imzokit

features:
  - icon: 🔐
    title: Один API для всех каналов
    details: E-IMZO на компьютере (PFX, ID-карта, BAIK, CKC), приложение E-IMZO ID-CARD и e-imzo-server.
  - icon: 🪝
    title: Хуки, composables, signals
    details: useLogin, useKeys, useSign, useMobileSign — одинаковые имена и поведение в React, Vue, Angular и Svelte.
    link: /en/reference/composables
    linkText: API
  - icon: 🧪
    title: Работает без E-IMZO
    details: "Демо-режим `?mock` и `imzokit mock-server`: разработка и тесты без ключа и VPN, на любом языке."
    link: /en/guides/testing
  - icon: 🧩
    title: 17 готовых примеров
    details: 7 фронтендов, приложение Expo и 9 бэкендов (Express, Fastify, Hono, NestJS, FastAPI, Django, PHP/Laravel, Go, Spring Boot); каждый проверяется в CI.
    link: /en/examples/
  - icon: 🛡️
    title: Безопасно по умолчанию
    details: /backend/* не попадает в браузер, id ключей только в памяти, сбой VPN не выдаётся за «неверную подпись».
  - icon: ⚡
    title: Лёгкий и быстрый
    details: ESM-пакеты без зависимостей, хеш OzDSt 1106 — 43 МиБ/с, встроенный генератор QR. Web Components — один скрипт (≈15 КБ gzip).
---

## За 30 секунд

```sh
npm i @imzokit/react     # или @imzokit/vue, @imzokit/angular, @imzokit/svelte, @imzokit/core
npm i @imzokit/server    # бэкенд (Node, Bun, Deno)
```

<<< @/../../../examples/frontend/react/src/App.tsx#app{tsx} [App.tsx (React)]
