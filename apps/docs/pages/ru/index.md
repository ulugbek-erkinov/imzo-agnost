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
    title: 18 готовых примеров
    details: 8 фронтендов (с Nuxt), приложение Expo и 9 бэкендов (Express, Fastify, Hono, NestJS, FastAPI, Django, PHP/Laravel, Go, Spring Boot); каждый проверяется в CI.
    link: /en/examples/
  - icon: 🛡️
    title: Безопасно по умолчанию
    details: /backend/* не попадает в браузер, id ключей только в памяти, сбой VPN не выдаётся за «неверную подпись».
  - icon: ⚡
    title: Лёгкий и быстрый
    details: ESM-пакеты без зависимостей, хеш OzDSt 1106 — 43 МиБ/с, встроенный генератор QR. Web Components — один скрипт (≈15 КБ gzip).
---

## За несколько минут

### 1. Установка

<!--@include: ../../snippets/home-install.md-->

### 2. Фронтенд: вход одним вызовом

Один и тот же API в четырёх фреймворках и чистом JS. `run(key)` — подпись через E-IMZO на компьютере, `run('mobile')` — ID-картой на телефоне.

<!--@include: ../../snippets/home-frontend.md-->

### 3. Бэкенд: готовые эндпоинты

Браузер не обращается к e-imzo-server напрямую — подпись проверяет ваш бэкенд. Для Node есть пакет, для других языков достаточно одного небольшого файла.

<!--@include: ../../snippets/home-backend.md-->

## Как это работает

1. **Браузер** получает challenge от бэкенда (`/frontend/challenge`).
2. **E-IMZO** (на компьютере или телефоне) подписывает его ключом пользователя (PKCS#7).
3. **Бэкенд** отправляет подпись в e-imzo-server (`/backend/auth`) и получает пользователя: ФИО, ПИНФЛ, ИНН.

Всё остальное: [Примеры](/ru/examples/) · [Хуки и composables](/ru/reference/composables) · [e-imzo-server](/ru/guides/e-imzo-server)
