---
title: "Angular bilan E-IMZO"
description: "Angular ilovasida E-IMZO elektron imzosi: kalit bilan kirish, ID-karta (QR), hujjat imzolash va backendda tekshirish. Toʻliq ishlaydigan misol."
---

# Angular bilan E-IMZO

Angular uchun signal'lar: standalone komponentlar, zone.js siz. `provideImzo` doʻkonni beradi. `injectLogin`, `injectKeys`, `injectSign` va `injectMobileSign` konstruktor yoki maydonlarda chaqiriladi va `Signal` qaytaradi.

::: tip
Bu sahifadagi kod `examples/` papkasidan olinadi va har bir PR da haqiqiy brauzerda tekshiriladi.
:::

## Oʻrnatish

```sh
npm i @imzokit/angular
```

## 1. Provider

<<< @/../../../examples/frontend/angular/src/main.ts{ts} [main.ts]

## 2. Holat va kalitlar: `injectImzo`, `injectKeys`

<<< @/../../../examples/frontend/angular/src/app/app.ts{ts} [app.ts]

## 3. Kirish: `injectLogin`

<<< @/../../../examples/frontend/angular/src/app/login-section.ts{ts} [login-section.ts]

## 4. Imzolash: `injectSign`

<<< @/../../../examples/frontend/angular/src/app/sign-section.ts{ts} [sign-section.ts]

## API

| | |
| --- | --- |
| `provideImzo(options)` | `bootstrapApplication` providerlari uchun |
| `injectImzo()` | `{ state: Signal<ImzoSnapshot>, store }` |
| `injectKeys()` | `{ keys: Signal, loading: Signal, refresh() }` |
| `injectLogin<U>(endpoints?)` | `{ run, pending(), error(), result(), prompt(), event(), reset }` |
| `injectSign()` / `injectMobileSign()` | Xuddi shunday shakl |

Barcha freymvorklar uchun umumiy maʼlumotnoma: [Hooks va composables](/reference/composables).

## Demo rejimi (E-IMZO siz)

Misolni `?mock` bilan oching: soxta kalit bilan imzolanadi. Backend esa `npx imzokit mock-server` ga ulanadi. Shunday qilib butun oqimni E-IMZO, VPN va API kalitisiz sinab koʻrish mumkin.

## Toʻliq misol

[`examples/frontend/angular`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/angular) · Backend uchun istalgan misolni oling: [Express](/frameworks/node-express), [FastAPI](/frameworks/fastapi), [Laravel](/frameworks/laravel), [Go](/frameworks/go) va boshqalar. Ular bir xil [API kontrakti](/examples/contract)ga amal qiladi.
