---
title: "Vanilla JS / TypeScript bilan E-IMZO"
description: "Vanilla JS / TypeScript ilovasida E-IMZO elektron imzosi: kalit bilan kirish, ID-karta (QR), hujjat imzolash va backendda tekshirish. Toʻliq ishlaydigan misol."
---

# Vanilla JS / TypeScript bilan E-IMZO

Frameworksiz: `createImzo` doʻkon, `createLogin` kirish oqimi, `autoLoadKeys` kalitlar. Hammasi `subscribe`/`getSnapshot` orqali ishlaydi.

::: tip
Bu sahifadagi kod `examples/` papkasidan olinadi va har bir PR da haqiqiy brauzerda tekshiriladi.
:::

## Oʻrnatish

```sh
npm i @imzokit/core
```

## Sahifa

<<< @/../../../examples/frontend/vanilla/index.html{html} [index.html]

## Kod

<<< @/../../../examples/frontend/vanilla/src/main.ts{ts} [main.ts]

## Demo rejimi (E-IMZO siz)

Misolni `?mock` bilan oching: soxta kalit bilan imzolanadi. Backend esa `npx imzokit mock-server` ga ulanadi. Shunday qilib butun oqimni E-IMZO, VPN va API kalitisiz sinab koʻrish mumkin.

## Toʻliq misol

[`examples/frontend/vanilla`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/vanilla) · Backend uchun istalgan misolni oling: [Express](/frameworks/node-express), [FastAPI](/frameworks/fastapi), [Laravel](/frameworks/laravel), [Go](/frameworks/go) va boshqalar. Ular bir xil [API kontrakti](/examples/contract)ga amal qiladi.
