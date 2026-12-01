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
    title: 18 ta tayyor misol
    details: 8 frontend (Nuxt bilan), Expo ilova va 9 backend (Express, Fastify, Hono, NestJS, FastAPI, Django, PHP/Laravel, Go, Spring Boot). Har biri CI da tekshiriladi.
    link: /examples/
  - icon: 🛡️
    title: Xavfsiz sukut boʻyicha
    details: /backend/* brauzerga chiqmaydi, kalit IDlari faqat xotirada, VPN uzilishi “notoʻgʻri imzo” deb koʻrsatilmaydi.
  - icon: ⚡
    title: Yengil va tez
    details: Bogʻliqliksiz ESM paketlar, OzDSt 1106 xeshi 43 MiB/s, QR generator ichida. Web Components bitta skript (≈15 KB gzip).
---

## Bir necha daqiqada

### 1. Oʻrnating

<!--@include: ../snippets/home-install.md-->

### 2. Frontend: kirish bitta chaqiruv

Bir xil API toʻrtta freymvorkda va oddiy JS da ishlaydi. `run(key)` kompyuterdagi E-IMZO bilan, `run('mobile')` esa telefondagi ID-karta bilan kiradi.

<!--@include: ../snippets/home-frontend.md-->

### 3. Backend: tayyor endpoint

Brauzer e-imzo-server ga toʻgʻridan-toʻgʻri murojaat qilmaydi. Imzoni backend tekshiradi. Node uchun tayyor paket bor, boshqa tillarda esa bitta kichik fayl yetadi.

<!--@include: ../snippets/home-backend.md-->

## Qanday ishlaydi

1. **Brauzer** backend dan challenge oladi (`/frontend/challenge`).
2. **E-IMZO** (kompyuterda yoki telefonda) challenge ni foydalanuvchi kaliti bilan imzolaydi (PKCS#7).
3. **Backend** imzoni e-imzo-server ga yuboradi (`/backend/auth`) va foydalanuvchini oladi: F.I.Sh., JShShIR, STIR.

Hammasini koʻrish: [Misollar](/examples/) · [Hooks va composables](/reference/composables) · [e-imzo-server](/guides/e-imzo-server)
