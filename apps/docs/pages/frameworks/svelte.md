---
title: "Svelte bilan E-IMZO"
description: "Svelte ilovasida E-IMZO elektron imzosi: kalit bilan kirish, ID-karta (QR), hujjat imzolash va backendda tekshirish. Toʻliq ishlaydigan misol."
---

# Svelte bilan E-IMZO

Svelte 4/5 va SvelteKit uchun store'lar. Ularni bitta modulda yarating va istalgan komponentda `$` bilan oʻqing: `$imzo`, `$keys`, `$login.pending`, `$prompt`.

::: tip
Bu sahifadagi kod `examples/` papkasidan olinadi va har bir PR da haqiqiy brauzerda tekshiriladi.
:::

## Oʻrnatish

```sh
npm i @imzokit/svelte
```

## 1. Store'lar

<<< @/../../../examples/frontend/svelte/src/imzo.ts{ts} [imzo.ts]

## 2. Komponent

<<< @/../../../examples/frontend/svelte/src/App.svelte{svelte} [App.svelte]

## API

| | |
| --- | --- |
| `imzoStore(options | store)` | `$imzo` (ImzoSnapshot) va `.store` |
| `keysStore(store)` | `$keys` va `.refresh()` |
| `loginStore<U>(store, endpoints?)` | `$login` (`pending`, `error`, `result`), `.run()`, `.prompt`, `.event` |
| `signStore(store)` / `mobileSignStore(store)` | Xuddi shunday shakl |

Barcha freymvorklar uchun umumiy maʼlumotnoma: [Hooks va composables](/reference/composables).

## Demo rejimi (E-IMZO siz)

Misolni `?mock` bilan oching: soxta kalit bilan imzolanadi. Backend esa `npx imzokit mock-server` ga ulanadi. Shunday qilib butun oqimni E-IMZO, VPN va API kalitisiz sinab koʻrish mumkin.

## Toʻliq misol

[`examples/frontend/svelte`](https://github.com/ulugbek-erkinov/imzokit/tree/main/examples/frontend/svelte) · Backend uchun istalgan misolni oling: [Express](/frameworks/node-express), [FastAPI](/frameworks/fastapi), [Laravel](/frameworks/laravel), [Go](/frameworks/go) va boshqalar. Ular bir xil [API kontrakti](/examples/contract)ga amal qiladi.
