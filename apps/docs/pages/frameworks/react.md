---
title: "React bilan E-IMZO"
description: "React ilovasida E-IMZO elektron imzosi: kalit bilan kirish, ID-karta (QR), hujjat imzolash va backendda tekshirish. Toʻliq ishlaydigan misol."
---

# React bilan E-IMZO

React 19 uchun hook'lar. `ImzoProvider` doʻkonni yaratadi va E-IMZO ni topadi. `useLogin`, `useKeys`, `useSign` va `useMobileSign` esa `pending`, `error`, `result` holatini qaytaradi va har bir render da yangilanadi.

::: tip
Bu sahifadagi kod `examples/` papkasidan olinadi va har bir PR da haqiqiy brauzerda tekshiriladi.
:::

## Oʻrnatish

```sh
npm i @imzokit/react
```

## 1. Provider

<<< @/../../../examples/frontend/react/src/main.tsx{tsx} [main.tsx]

## 2. Holat va kalitlar: `useImzo`, `useKeys`

<<< @/../../../examples/frontend/react/src/App.tsx#app{tsx} [App.tsx]

## 3. Kirish: `useLogin`

<<< @/../../../examples/frontend/react/src/App.tsx#login{tsx} [App.tsx · LoginSection]

## 4. Imzolash: `useSign`

<<< @/../../../examples/frontend/react/src/App.tsx#sign{tsx} [App.tsx · SignSection]

## 5. QR kod va deeplink: `prompt`

<<< @/../../../examples/frontend/react/src/MobilePrompt.tsx{tsx} [MobilePrompt.tsx]

## API

| | |
| --- | --- |
| `<ImzoProvider options store>` | Doʻkonni yaratadi (yoki `store` ni oladi), mount da ulanadi, unmount da kalitlarni chiqaradi |
| `useImzo()` | `ImzoSnapshot`: `status`, `channel`, `desktop`, `version`, `keys`, `error` |
| `useKeys()` | `{ keys, loading, refresh }`: E-IMZO tayyor boʻlganda bir marta yuklanadi |
| `useLogin<U>(endpoints?)` | `{ run(key | "mobile"), pending, error, result: U, prompt, event, reset }` |
| `useSign()` | `{ run(key, data, options?), pending, error, result, reset }` |
| `useMobileSign()` | `{ run({ auth: true } | { sign: data }), prompt, event, … }` |
| `useImzoStore()` | `ImzoStore` ning oʻzi (hooklardan tashqaridagi kod uchun) |

Barcha freymvorklar uchun umumiy maʼlumotnoma: [Hooks va composables](/reference/composables).

## Demo rejimi (E-IMZO siz)

Misolni `?mock` bilan oching: soxta kalit bilan imzolanadi. Backend esa `npx imzokit mock-server` ga ulanadi. Shunday qilib butun oqimni E-IMZO, VPN va API kalitisiz sinab koʻrish mumkin.

## Toʻliq misol

[`examples/frontend/react`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/react) · Backend uchun istalgan misolni oling: [Express](/frameworks/node-express), [FastAPI](/frameworks/fastapi), [Laravel](/frameworks/laravel), [Go](/frameworks/go) va boshqalar. Ular bir xil [API kontrakti](/examples/contract)ga amal qiladi.
