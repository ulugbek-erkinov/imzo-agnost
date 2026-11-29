---
title: "Next.js bilan E-IMZO"
description: "Next.js ilovasida E-IMZO elektron imzosi: kalit bilan kirish, ID-karta (QR), hujjat imzolash va backendda tekshirish. Toʻliq ishlaydigan misol."
---

# Next.js bilan E-IMZO

Frontend va backend bitta ilovada (App Router). Route handler'lar `createImzoHandlers` va `createFrontendProxy` dan foydalanadi. Sahifa esa React hook'lari bilan ishlaydigan client komponent.

::: tip
Bu sahifadagi kod `examples/` papkasidan olinadi va har bir PR da haqiqiy brauzerda tekshiriladi.
:::

## Oʻrnatish

```sh
npm i @imzokit/react @imzokit/server
```

## 1. Server qismi

<<< @/../../../examples/frontend/nextjs/lib/imzo.ts{ts} [lib/imzo.ts]

## 2. /frontend proksi

```ts [app/frontend/[...path]/route.ts]
export { frontendRoute as GET, frontendRoute as POST } from '@/lib/imzo';
```

## 3. Kirish endpointi

<<< @/../../../examples/frontend/nextjs/app/api/auth/login/route.ts{ts} [app/api/auth/login/route.ts]

## 4. Client komponent

<<< @/../../../examples/frontend/nextjs/app/demo.tsx{tsx} [app/demo.tsx]

## Demo rejimi (E-IMZO siz)

Misolni `?mock` bilan oching: soxta kalit bilan imzolanadi. Backend esa `npx imzokit mock-server` ga ulanadi. Shunday qilib butun oqimni E-IMZO, VPN va API kalitisiz sinab koʻrish mumkin.

## Toʻliq misol

[`examples/frontend/nextjs`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/nextjs) · Backend uchun istalgan misolni oling: [Express](/frameworks/node-express), [FastAPI](/frameworks/fastapi), [Laravel](/frameworks/laravel), [Go](/frameworks/go) va boshqalar. Ular bir xil [API kontrakti](/examples/contract)ga amal qiladi.
