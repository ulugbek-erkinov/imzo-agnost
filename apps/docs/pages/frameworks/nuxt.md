---
title: "Nuxt bilan E-IMZO"
description: "Nuxt ilovasida E-IMZO elektron imzosi: kalit bilan kirish, ID-karta (QR), hujjat imzolash va backendda tekshirish. Toʻliq ishlaydigan misol."
---

# Nuxt bilan E-IMZO

Frontend va backend bitta Nuxt 4 ilovasida. Nitro server route'lari `createImzoHandlers` va `createFrontendProxy` dan foydalanadi. Sahifa esa Vue composable'lari bilan ishlaydi, plagin `app/plugins/*.client.ts` da.

::: tip
Bu sahifadagi kod `examples/` papkasidan olinadi va har bir PR da haqiqiy brauzerda tekshiriladi.
:::

## Oʻrnatish

```sh
npm i @imzokit/vue @imzokit/server
```

## 1. Client plagin

<<< @/../../../examples/frontend/nuxt/app/plugins/imzokit.client.ts{ts} [app/plugins/imzokit.client.ts]

## 2. Server qismi

<<< @/../../../examples/frontend/nuxt/server/utils/imzo.ts{ts} [server/utils/imzo.ts]

## 3. Kirish endpointi

<<< @/../../../examples/frontend/nuxt/server/api/auth/login.post.ts{ts} [server/api/auth/login.post.ts]

## 4. Komponent

<<< @/../../../examples/frontend/nuxt/app/components/ImzoDemo.vue{vue} [app/components/ImzoDemo.vue]

## 5. Konfiguratsiya

<<< @/../../../examples/frontend/nuxt/nuxt.config.ts{ts} [nuxt.config.ts]

## Demo rejimi (E-IMZO siz)

Misolni `?mock` bilan oching: soxta kalit bilan imzolanadi. Backend esa `npx imzokit mock-server` ga ulanadi. Shunday qilib butun oqimni E-IMZO, VPN va API kalitisiz sinab koʻrish mumkin.

## Toʻliq misol

[`examples/frontend/nuxt`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/nuxt) · Backend uchun istalgan misolni oling: [Express](/frameworks/node-express), [FastAPI](/frameworks/fastapi), [Laravel](/frameworks/laravel), [Go](/frameworks/go) va boshqalar. Ular bir xil [API kontrakti](/examples/contract)ga amal qiladi.
