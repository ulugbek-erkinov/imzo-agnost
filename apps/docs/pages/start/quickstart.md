---
title: "Tezkor start"
description: "5 daqiqada E-IMZO bilan kirish va hujjat imzolash: frontend (React, Vue, Angular, Svelte yoki JS) va backend (Node, Python, PHP, Go, Java). E-IMZO siz demo rejim."
---

# Tezkor start

Ikki qism kerak boʻladi. Frontend foydalanuvchi kompyuteridagi E-IMZO (yoki telefondagi ID-karta) bilan imzolaydi. Backend esa imzoni e-imzo-server orqali tekshiradi. Brauzer e-imzo-server ga toʻgʻridan-toʻgʻri murojaat qilmaydi.

## 1. Paketlarni oʻrnating

::: code-group

```sh [npm]
npm i @imzokit/core        # browser (React: @imzokit/react, Vue: @imzokit/vue, …)
npm i @imzokit/server      # backend
```

```sh [pnpm]
pnpm add @imzokit/core
pnpm add @imzokit/server
```

:::

## 2. Frontend: kirish bitta chaqiruv bilan

`createLogin` (React da `useLogin`) challenge oladi, uni imzolaydi va backend ga yuboradi:

::: code-group
<<< @/../../../examples/frontend/react/src/App.tsx#login{tsx} [React]
<<< @/../../../examples/frontend/vanilla/src/main.ts{ts} [JavaScript]
:::

## 3. Backend: tayyor endpointlar

`createImzoHandlers` kirish, mobil kirish, hujjatni tekshirish va health uchun tayyor mantiq beradi:

<<< @/../../../examples/backend/express/src/server.ts{ts} [server.ts]

## 4. E-IMZO siz ishga tushiring

Soxta e-imzo-server va frontend dagi `?mock` bilan hamma narsani hoziroq sinab koʻrish mumkin:

```sh
npx imzokit mock-server                                  # 127.0.0.1:8080
IMZO_SERVER_URL=http://127.0.0.1:8080 node server.ts     # :3000
# → http://localhost:5173/?mock
```

## Keyingi qadam

Freymvorkingizni tanlang: [React](/frameworks/react) · [Vue](/frameworks/vue) · [Angular](/frameworks/angular) · [Svelte](/frameworks/svelte) · [Python](/frameworks/fastapi) · [PHP](/frameworks/laravel) · [Go](/frameworks/go) · [Java](/frameworks/spring-boot). Real serverni oʻrnatish: [e-imzo-server](/guides/e-imzo-server).
