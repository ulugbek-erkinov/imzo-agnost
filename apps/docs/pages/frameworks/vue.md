---
title: "Vue bilan E-IMZO"
description: "Vue ilovasida E-IMZO elektron imzosi: kalit bilan kirish, ID-karta (QR), hujjat imzolash va backendda tekshirish. Toʻliq ishlaydigan misol."
---

# Vue bilan E-IMZO

Vue 3 uchun composable'lar. `createImzoPlugin` doʻkonni ilovaga beradi. `useLogin`, `useKeys`, `useSign` va `useMobileSign` esa `ComputedRef` qaytaradi, shuning uchun shablonda toʻgʻridan-toʻgʻri ishlatiladi.

::: tip
Bu sahifadagi kod `examples/` papkasidan olinadi va har bir PR da haqiqiy brauzerda tekshiriladi.
:::

## Oʻrnatish

```sh
npm i @imzokit/vue
```

## 1. Plagin

<<< @/../../../examples/frontend/vue/src/main.ts{ts} [main.ts]

## 2. Holat va kalitlar: `useImzo`, `useKeys`

<<< @/../../../examples/frontend/vue/src/App.vue{vue} [App.vue]

## 3. Kirish: `useLogin`

<<< @/../../../examples/frontend/vue/src/LoginSection.vue{vue} [LoginSection.vue]

## 4. Imzolash: `useSign`

<<< @/../../../examples/frontend/vue/src/SignSection.vue{vue} [SignSection.vue]

## 5. QR kod va deeplink

<<< @/../../../examples/frontend/vue/src/MobilePrompt.vue{vue} [MobilePrompt.vue]

## API

| | |
| --- | --- |
| `createImzoPlugin(options | store)` | `app.use(...)`: doʻkon, ulanish va unmount da tozalash |
| `useImzo()` | `{ state: ShallowRef<ImzoSnapshot>, store }` |
| `useKeys()` | `{ keys, loading }` — `ComputedRef`, va `refresh()` |
| `useLogin<U>(endpoints?)` | `{ run, pending, error, result, prompt, event, reset }` — refs |
| `useSign()` / `useMobileSign()` | Xuddi shunday shakl; `run(key, data)` / `run(intent)` |

Barcha freymvorklar uchun umumiy maʼlumotnoma: [Hooks va composables](/reference/composables).

## Demo rejimi (E-IMZO siz)

Misolni `?mock` bilan oching: soxta kalit bilan imzolanadi. Backend esa `npx imzokit mock-server` ga ulanadi. Shunday qilib butun oqimni E-IMZO, VPN va API kalitisiz sinab koʻrish mumkin.

## Toʻliq misol

[`examples/frontend/vue`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/vue) · Backend uchun istalgan misolni oling: [Express](/frameworks/node-express), [FastAPI](/frameworks/fastapi), [Laravel](/frameworks/laravel), [Go](/frameworks/go) va boshqalar. Ular bir xil [API kontrakti](/examples/contract)ga amal qiladi.
